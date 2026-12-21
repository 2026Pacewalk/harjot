import "server-only";
import type { Prisma } from "@prisma/client";
import { cache } from "react";
import { CONTENT_DEFAULTS, type ContentKey, type ContentOf } from "./content-schema";
import { db } from "./db";
import { SETTINGS_DEFAULTS, type Settings } from "./settings-schema";

// ── Settings & content ────────────────────────────────────────

export const getSettings = cache(async (): Promise<Settings> => {
  const merged = structuredClone(SETTINGS_DEFAULTS) as Settings;
  const rows = await db.setting.findMany();
  for (const row of rows) {
    const key = row.key as keyof Settings;
    if (key in merged && row.value && typeof row.value === "object") {
      Object.assign(merged[key], row.value);
    }
  }
  return merged;
});

const getContentMap = cache(async () => {
  const rows = await db.contentBlock.findMany();
  return new Map(rows.map((r) => [r.key, r.data]));
});

export async function getContent<K extends ContentKey>(key: K): Promise<ContentOf<K>> {
  const stored = (await getContentMap()).get(key);
  const defaults = CONTENT_DEFAULTS[key];
  if (!stored || typeof stored !== "object") return defaults;
  return { ...defaults, ...(stored as object) } as ContentOf<K>;
}

export async function getContents<K extends ContentKey>(...keys: K[]) {
  const entries = await Promise.all(keys.map(async (k) => [k, await getContent(k)] as const));
  return Object.fromEntries(entries) as { [P in K]: ContentOf<P> };
}

/** Sample records are visible only while the admin keeps placeholders switched on. */
const placeholderFilter = cache(async () => {
  const s = await getSettings();
  return s.display.showPlaceholders ? {} : { isPlaceholder: false };
});

// ── Profiles & statistics ─────────────────────────────────────

export const getProfile = cache(async (key: string) => {
  return db.profile.findUnique({ where: { key } });
});

export const getStatistics = cache(async (profileKey: string) => {
  return db.statistic.findMany({
    where: { profileKey, isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
});

// ── Portfolio ─────────────────────────────────────────────────

const projectCard = {
  categories: { select: { name: true, slug: true } },
} satisfies Prisma.ProjectInclude;

export type ProjectCardData = Prisma.ProjectGetPayload<{ include: typeof projectCard }>;

export const getFeaturedProjects = cache(async (limit = 3) => {
  return db.project.findMany({
    where: { isPublished: true, isFeatured: true, ...(await placeholderFilter()) },
    include: projectCard,
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    take: limit,
  });
});

export const getPortfolio = cache(async () => {
  return db.project.findMany({
    where: { isPublished: true, ...(await placeholderFilter()) },
    include: projectCard,
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
  });
});

export const getPortfolioCategories = cache(async () => {
  const filter = await placeholderFilter();
  const categories = await db.category.findMany({
    where: { isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { projects: { where: { isPublished: true, ...filter } } } } },
  });
  return categories.filter((c) => c._count.projects > 0);
});

export const getProjectBySlug = cache(async (slug: string) => {
  return db.project.findFirst({
    where: { slug, isPublished: true, ...(await placeholderFilter()) },
    include: {
      categories: { select: { id: true, name: true, slug: true } },
      media: { orderBy: { sortOrder: "asc" } },
      videos: { where: { isPublished: true }, orderBy: { sortOrder: "asc" } },
      results: { where: { isPublished: true }, orderBy: { sortOrder: "asc" } },
      testimonials: { where: { isPublished: true, permissionConfirmed: true }, orderBy: { sortOrder: "asc" } },
    },
  });
});

export type ProjectDetail = NonNullable<Awaited<ReturnType<typeof getProjectBySlug>>>;

export async function getRelatedProjects(projectId: string, categoryIds: string[], limit = 3) {
  const filter = await placeholderFilter();
  const related = await db.project.findMany({
    where: {
      id: { not: projectId },
      isPublished: true,
      ...filter,
      ...(categoryIds.length ? { categories: { some: { id: { in: categoryIds } } } } : {}),
    },
    include: projectCard,
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    take: limit,
  });
  if (related.length >= limit || !categoryIds.length) return related;
  const fill = await db.project.findMany({
    where: { id: { notIn: [projectId, ...related.map((r) => r.id)] }, isPublished: true, ...filter },
    include: projectCard,
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    take: limit - related.length,
  });
  return [...related, ...fill];
}

export const getAllProjectSlugs = cache(async () => {
  return db.project.findMany({
    where: { isPublished: true, isPlaceholder: false },
    select: { slug: true, updatedAt: true },
  });
});

// ── Video ─────────────────────────────────────────────────────

const videoInclude = {
  category: { select: { name: true, slug: true } },
  project: { select: { slug: true, title: true } },
} satisfies Prisma.VideoInclude;

export type VideoData = Prisma.VideoGetPayload<{ include: typeof videoInclude }>;

export const getShowreel = cache(async () => {
  return db.video.findFirst({
    where: { isPublished: true, isShowreel: true, ...(await placeholderFilter()) },
    include: videoInclude,
    orderBy: [{ isPlaceholder: "asc" }, { sortOrder: "asc" }],
  });
});

export const getFeaturedReels = cache(async (limit = 12) => {
  return db.video.findMany({
    where: { isPublished: true, isFeatured: true, isShowreel: false, ...(await placeholderFilter()) },
    include: videoInclude,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: limit,
  });
});

export async function getReelsByCategories(slugs: string[], limit = 8) {
  const filter = await placeholderFilter();
  const where: Prisma.VideoWhereInput = { isPublished: true, isShowreel: false, ...filter };
  if (slugs.length) where.category = { slug: { in: slugs } };
  const videos = await db.video.findMany({ where, include: videoInclude, orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }], take: limit });
  return videos.length || !slugs.length ? videos : getFeaturedReels(limit);
}

// ── Collaboration & commercial ────────────────────────────────

export const getIndustries = cache(async () => {
  return db.industry.findMany({ where: { isVisible: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
});

export const getPackages = cache(async () => {
  return db.commercialPackage.findMany({
    where: { isPublic: true, isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
});

export type PackageData = Awaited<ReturnType<typeof getPackages>>[number];

export const getFaqs = cache(async () => {
  return db.faq.findMany({ where: { isPublished: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
});

// ── Proof (verified only) ─────────────────────────────────────

export const getTestimonials = cache(async () => {
  return db.testimonial.findMany({
    where: { isPublished: true, permissionConfirmed: true },
    include: { project: { select: { slug: true, title: true } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
});

export const getBrands = cache(async () => {
  return db.brand.findMany({
    where: { isPublished: true, permissionConfirmed: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
});

export const getResults = cache(async () => {
  return db.resultMetric.findMany({
    where: { isPublished: true },
    include: { project: { select: { slug: true, title: true } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
});

// ── Landing pages & SEO ───────────────────────────────────────

export const getLandingPage = cache(async (slug: string) => {
  return db.landingPage.findFirst({ where: { slug, isPublished: true } });
});

export const getLandingPages = cache(async () => {
  return db.landingPage.findMany({ where: { isPublished: true }, select: { slug: true, audience: true, updatedAt: true } });
});

export const getSeoEntry = cache(async (path: string) => {
  return db.seoEntry.findUnique({ where: { path } });
});
