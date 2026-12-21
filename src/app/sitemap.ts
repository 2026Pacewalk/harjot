import type { MetadataRoute } from "next";
import { getAllProjectSlugs, getLandingPages } from "@/lib/data";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, landing] = await Promise.all([getAllProjectSlugs(), getLandingPages()]);
  const now = new Date();

  const staticRoutes: [string, number][] = [
    ["/", 1],
    ["/portfolio", 0.9],
    ["/harjot-singh-bains", 0.9],
    ["/property1313", 0.8],
    ["/collaborations", 0.9],
    ["/commercial-kit", 0.9],
    ["/pacewalk", 0.7],
    ["/agency-partners", 0.7],
    ["/collaborate", 0.8],
    ["/contact", 0.7],
    ["/privacy", 0.2],
    ["/terms", 0.2],
    ["/disclaimer", 0.2],
  ];

  return [
    ...staticRoutes.map(([path, priority]) => ({ url: siteUrl(path), lastModified: now, changeFrequency: "weekly" as const, priority })),
    ...projects.map((p) => ({ url: siteUrl(`/projects/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...landing.map((l) => ({ url: siteUrl(`/collaborate/${l.slug}`), lastModified: l.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
