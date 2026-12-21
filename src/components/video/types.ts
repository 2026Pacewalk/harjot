import type { VideoData } from "@/lib/data";

/** Serializable video shape passed to client components. */
export type ReelItem = {
  id: string;
  title: string;
  brand: string | null;
  location: string | null;
  description: string | null;
  categoryName: string | null;
  harjotFeatured: boolean;
  orientation: string;
  sourceType: string;
  videoUrl: string | null;
  externalUrl: string | null;
  instagramUrl: string | null;
  posterUrl: string | null;
  posterAlt: string | null;
  projectSlug: string | null;
  isPlaceholder: boolean;
};

export function toReelItem(v: VideoData): ReelItem {
  return {
    id: v.id,
    title: v.title,
    brand: v.brand,
    location: v.location,
    description: v.description,
    categoryName: v.category?.name ?? null,
    harjotFeatured: v.harjotFeatured,
    orientation: v.orientation,
    sourceType: v.sourceType,
    videoUrl: v.videoUrl,
    externalUrl: v.externalUrl,
    instagramUrl: v.instagramUrl || (v.sourceType === "instagram" ? v.externalUrl : null),
    posterUrl: v.posterUrl,
    posterAlt: v.posterAlt,
    projectSlug: v.project?.slug ?? null,
    isPlaceholder: v.isPlaceholder,
  };
}
