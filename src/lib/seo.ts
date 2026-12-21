import "server-only";
import type { Metadata } from "next";
import { getSeoEntry, getSettings } from "./data";
import { siteUrl } from "./utils";

type PageSeo = {
  path: string;
  title?: string;
  description?: string | null;
  image?: string | null;
  type?: "website" | "article" | "profile";
  noindex?: boolean;
};

/** Merges per-route admin SEO overrides with page defaults and global settings. */
export async function pageMetadata({ path, title, description, image, type = "website", noindex }: PageSeo): Promise<Metadata> {
  const [settings, entry] = await Promise.all([getSettings(), getSeoEntry(path)]);
  const pageTitle = entry?.title || title;
  const fullTitle = pageTitle ? settings.seo.titleTemplate.replace("%s", pageTitle) : settings.seo.defaultTitle;
  const desc = entry?.description || description || settings.seo.defaultDescription;
  const canonical = entry?.canonical || path;
  const ogImage = entry?.ogImage || image || settings.seo.ogImage || `/og?title=${encodeURIComponent(pageTitle ?? settings.general.tagline)}`;
  const robots = entry?.robots || (noindex ? "noindex,nofollow" : "index,follow");

  return {
    title: { absolute: fullTitle },
    description: desc,
    alternates: { canonical },
    robots: {
      index: !robots.includes("noindex"),
      follow: !robots.includes("nofollow"),
    },
    openGraph: {
      title: fullTitle,
      description: desc,
      url: canonical,
      siteName: settings.general.siteName,
      type,
      locale: "en_IN",
      images: [{ url: ogImage, width: 1200, height: 630, alt: pageTitle ?? settings.general.siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [ogImage],
    },
  };
}

export function absolute(path?: string | null) {
  if (!path) return undefined;
  return path.startsWith("http") ? path : siteUrl(path);
}
