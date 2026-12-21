import "server-only";
import { getFeaturedReels } from "./data";
import { db } from "./db";
import { slugify } from "./utils";

export type Poster = { url: string; alt: string; title: string; href: string | null; category: string | null };

/** Reel covers used as imagery across the site (wall of work, category tiles, feed previews). */
export async function getPosters(limit = 16): Promise<Poster[]> {
  const reels = await getFeaturedReels(limit);
  return reels
    .filter((r) => r.posterUrl)
    .map((r) => ({
      url: r.posterUrl!,
      alt: r.posterAlt || r.title,
      title: r.title,
      href: r.instagramUrl || r.externalUrl,
      category: r.category?.slug ?? null,
    }));
}

export type CategoryLink = { label: string; slug: string; href: string };

/** Maps free-text profile categories onto portfolio filters where one exists. */
export async function getCategoryLinks(names: string[]): Promise<CategoryLink[]> {
  const categories = await db.category.findMany({ select: { slug: true, name: true } });
  return names.map((label) => {
    const match = categories.find((c) => c.slug === slugify(label) || c.name.toLowerCase() === label.toLowerCase());
    return { label, slug: match?.slug ?? slugify(label), href: match ? `/portfolio?category=${match.slug}` : "/portfolio" };
  });
}

export function instagramHandle(url?: string | null) {
  const handle = url?.match(/instagram\.com\/([^/?#]+)/)?.[1];
  return handle ? `@${handle}` : null;
}
