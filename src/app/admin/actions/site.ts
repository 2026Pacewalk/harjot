"use server";

import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { CONTENT_DEFAULTS, CONTENT_SCHEMA, type ContentKey } from "@/lib/content-schema";
import { parseFields } from "@/lib/admin/form-data";
import { PROFILE_FIELDS } from "@/lib/admin/profile-fields";
import { requireUser } from "@/lib/auth";
import { PROFILE_KEYS } from "@/lib/constants";
import { getSettings } from "@/lib/data";
import { db } from "@/lib/db";
import { SETTINGS_GROUPS, type SettingsGroupKey } from "@/lib/settings-schema";
import type { RecordFormState } from "@/components/admin/record-form";

export async function saveSettingsGroup(group: SettingsGroupKey, _prev: RecordFormState, formData: FormData): Promise<RecordFormState> {
  await requireUser("settings");
  const def = SETTINGS_GROUPS.find((g) => g.key === group);
  if (!def) return { error: "Unknown settings group" };

  const { data, errors } = parseFields(def.fields, formData, { emptyAsString: true });
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", fieldErrors: errors };

  if (group === "analytics") {
    for (const key of ["ga4Id", "gtmId", "metaPixelId"]) {
      const v = String(data[key] ?? "");
      if (v && !/^[A-Za-z0-9-]+$/.test(v)) return { error: "Analytics IDs may only contain letters, numbers and dashes.", fieldErrors: { [key]: "Invalid ID" } };
    }
  }

  const current = (await getSettings())[group];
  const value = { ...current, ...data };
  await db.setting.upsert({ where: { key: group }, create: { key: group, value }, update: { value } });
  revalidatePath("/", "layout");
  return { ok: true, message: `${def.label} saved.` };
}

export async function saveContentBlock(key: ContentKey, _prev: RecordFormState, formData: FormData): Promise<RecordFormState> {
  await requireUser("content");
  const schema = CONTENT_SCHEMA.find((s) => s.key === key);
  if (!schema) return { error: "Unknown content block" };

  const { data, errors } = parseFields(schema.fields, formData, { emptyAsString: true });
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", fieldErrors: errors };

  const stored = await db.contentBlock.findUnique({ where: { key } });
  const merged = { ...(CONTENT_DEFAULTS[key] as object), ...((stored?.data as object) ?? {}), ...data } as Prisma.InputJsonObject;
  await db.contentBlock.upsert({ where: { key }, create: { key, data: merged }, update: { data: merged } });
  revalidatePath("/", "layout");
  return { ok: true, message: `${schema.label} saved.` };
}

export async function resetContentBlock(key: ContentKey) {
  await requireUser("content");
  if (!(key in CONTENT_DEFAULTS)) return;
  await db.contentBlock.upsert({ where: { key }, create: { key, data: CONTENT_DEFAULTS[key] }, update: { data: CONTENT_DEFAULTS[key] } });
  revalidatePath("/", "layout");
}

export async function saveProfile(key: string, _prev: RecordFormState, formData: FormData): Promise<RecordFormState> {
  await requireUser("content");
  if (!(PROFILE_KEYS as readonly string[]).includes(key)) return { error: "Unknown profile" };

  const { data, errors } = parseFields(PROFILE_FIELDS, formData);
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", fieldErrors: errors };

  const name = String(data.name ?? "");
  await db.profile.upsert({
    where: { key },
    create: { key, ...data, name } as never,
    update: data as never,
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile saved." };
}

export async function saveSeoEntry(path: string, _prev: RecordFormState, formData: FormData): Promise<RecordFormState> {
  await requireUser("content");
  if (!path.startsWith("/")) return { error: "Invalid path" };
  const clean = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max) || null;
  const entry = {
    title: clean("title", 120),
    description: clean("description", 320),
    ogImage: clean("ogImage", 500),
    canonical: clean("canonical", 500),
    robots: clean("robots", 40),
  };
  if (Object.values(entry).every((v) => !v)) {
    await db.seoEntry.deleteMany({ where: { path } });
  } else {
    await db.seoEntry.upsert({ where: { path }, create: { path, ...entry }, update: entry });
  }
  revalidatePath("/", "layout");
  return { ok: true, message: `SEO saved for ${path}` };
}
