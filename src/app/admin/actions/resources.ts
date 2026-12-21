"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { parseFields } from "@/lib/admin/form-data";
import { delegate, getResource } from "@/lib/admin/resources";
import { requireUser } from "@/lib/auth";
import { importInstagramThumbnail, importInstagramVideo } from "@/lib/instagram";
import { slugify } from "@/lib/utils";

export type FormState = { error?: string; fieldErrors?: Record<string, string> } | undefined;

async function uniqueSlug(model: Parameters<typeof delegate>[0], base: string, excludeId?: string) {
  const root = slugify(base) || "item";
  let candidate = root;
  for (let i = 2; i < 200; i++) {
    const existing = await delegate(model).findFirst({ where: { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) } });
    if (!existing) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

export async function saveResource(resourceKey: string, id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const config = getResource(resourceKey);
  if (!config) return { error: "Unknown section" };
  const user = await requireUser(config.area);

  const { data, errors } = parseFields(config.fields, formData);
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", fieldErrors: errors };

  const rule = config.validate?.(data);
  if (rule) return { error: rule };

  // Instagram reels without a poster: copy the cover image locally so the card isn't blank.
  if (config.model === "video" && !data.posterUrl) {
    const igUrl = [data.externalUrl, data.instagramUrl].find((u) => typeof u === "string" && /instagram\.com\/(reel|reels|p|tv)\//.test(u)) as string | undefined;
    if (igUrl) data.posterUrl = await importInstagramThumbnail(igUrl, user.id);
  }
  // Instagram reels without a video file: copy the MP4 locally so it plays reliably on-site.
  if (config.model === "video" && data.sourceType === "instagram" && !data.videoUrl) {
    const igUrl = [data.externalUrl, data.instagramUrl].find((u) => typeof u === "string" && /instagram\.com\/(reel|reels|p|tv)\//.test(u)) as string | undefined;
    if (igUrl) data.videoUrl = await importInstagramVideo(igUrl, user.id);
  }

  if (config.fields.some((f) => f.name === "slug")) {
    const source = (data.slug as string | null) || (config.slugFrom ? (data[config.slugFrom] as string) : "");
    data.slug = await uniqueSlug(config.model, source, id ?? undefined);
  }

  try {
    if (id) await delegate(config.model).update({ where: { id }, data });
    else await delegate(config.model).create({ data });
  } catch (err) {
    console.error("[admin save]", err);
    return { error: "Could not save. Check for duplicate values and try again." };
  }

  revalidatePath("/", "layout");
  redirect(`/admin/${config.key}?saved=1`);
}

export async function deleteResource(resourceKey: string, id: string) {
  const config = getResource(resourceKey);
  if (!config) throw new Error("Unknown section");
  await requireUser(config.area);
  await delegate(config.model).delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect(`/admin/${config.key}?deleted=1`);
}

export async function duplicateResource(resourceKey: string, id: string) {
  const config = getResource(resourceKey);
  if (!config?.duplicable) throw new Error("Not duplicable");
  await requireUser(config.area);
  const record = await delegate(config.model).findUnique({ where: { id } });
  if (!record) throw new Error("Not found");

  const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = record;
  void _id;
  void _c;
  void _u;
  const titleKey = config.titleField;
  const copy: Record<string, unknown> = { ...rest, [titleKey]: `${rest[titleKey]} (copy)` };
  if ("slug" in copy) copy.slug = await uniqueSlug(config.model, `${rest.slug}-copy`);
  if ("isPublic" in copy) copy.isPublic = false;
  if ("isPublished" in copy) copy.isPublished = false;
  // Prisma rejects explicit nulls for Json columns; drop them.
  for (const [k, v] of Object.entries(copy)) if (v === null) delete copy[k];

  const created = await delegate(config.model).create({ data: copy });
  revalidatePath("/", "layout");
  redirect(`/admin/${config.key}/${created.id}?duplicated=1`);
}

export async function toggleResourceFlag(resourceKey: string, id: string, field: string) {
  const config = getResource(resourceKey);
  if (!config) throw new Error("Unknown section");
  await requireUser(config.area);
  if (!config.fields.some((f) => f.name === field && f.type === "boolean")) throw new Error("Invalid field");
  const record = await delegate(config.model).findUnique({ where: { id } });
  if (!record) throw new Error("Not found");
  const next = { [field]: !record[field] };
  const rule = config.validate?.({ ...record, ...next });
  if (rule) redirect(`/admin/${config.key}?error=${encodeURIComponent(rule)}`);
  await delegate(config.model).update({ where: { id }, data: next });
  revalidatePath("/", "layout");
}
