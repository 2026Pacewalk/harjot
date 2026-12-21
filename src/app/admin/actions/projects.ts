"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { RecordFormState } from "@/components/admin/record-form";
import { parseFields } from "@/lib/admin/form-data";
import { PROJECT_FIELDS } from "@/lib/admin/project-fields";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

async function uniqueProjectSlug(base: string, excludeId?: string) {
  const root = slugify(base) || "project";
  let slug = root;
  for (let i = 2; await db.project.findFirst({ where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) } }); i++) slug = `${root}-${i}`;
  return slug;
}

export async function saveProject(id: string | null, _prev: RecordFormState, formData: FormData): Promise<RecordFormState> {
  await requireUser("content");
  const { data, errors } = parseFields(PROJECT_FIELDS, formData);
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", fieldErrors: errors };

  const categoryIds = (data.categories as string[]) ?? [];
  delete data.categories;
  data.slug = await uniqueProjectSlug((data.slug as string) || (data.title as string), id ?? undefined);

  const existing = id ? await db.project.findUnique({ where: { id }, select: { publishedAt: true } }) : null;
  if (data.isPublished && !existing?.publishedAt) data.publishedAt = new Date();

  try {
    if (id) {
      await db.project.update({ where: { id }, data: { ...(data as object), categories: { set: categoryIds.map((c) => ({ id: c })) } } });
    } else {
      const created = await db.project.create({ data: { ...(data as { title: string; slug: string }), categories: { connect: categoryIds.map((c) => ({ id: c })) } } });
      id = created.id;
    }
  } catch (err) {
    console.error("[project save]", err);
    return { error: "Could not save the project. Please try again." };
  }

  revalidatePath("/", "layout");
  redirect(`/admin/projects/${id}?saved=1`);
}

export async function deleteProject(id: string) {
  await requireUser("content");
  await db.project.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/projects?deleted=1");
}

export async function addProjectMedia(projectId: string, formData: FormData) {
  await requireUser("content");
  const url = String(formData.get("url") ?? "").trim();
  if (!/^(https?:\/\/|\/)/.test(url)) return;
  const count = await db.projectMedia.count({ where: { projectId } });
  await db.projectMedia.create({
    data: {
      projectId,
      url,
      kind: formData.get("kind") === "bts" ? "bts" : "gallery",
      alt: String(formData.get("alt") ?? "").slice(0, 300) || null,
      caption: String(formData.get("caption") ?? "").slice(0, 500) || null,
      sortOrder: count,
    },
  });
  revalidatePath("/", "layout");
}

export async function updateProjectMedia(mediaId: string, formData: FormData) {
  await requireUser("content");
  await db.projectMedia.update({
    where: { id: mediaId },
    data: {
      kind: formData.get("kind") === "bts" ? "bts" : "gallery",
      alt: String(formData.get("alt") ?? "").slice(0, 300) || null,
      caption: String(formData.get("caption") ?? "").slice(0, 500) || null,
      sortOrder: Number(formData.get("sortOrder")) || 0,
    },
  });
  revalidatePath("/", "layout");
}

export async function deleteProjectMedia(mediaId: string) {
  await requireUser("content");
  await db.projectMedia.delete({ where: { id: mediaId } });
  revalidatePath("/", "layout");
}
