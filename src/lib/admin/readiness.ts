import "server-only";
import { getSettings } from "../data";
import { db } from "../db";
import { statFile } from "../storage";

export type ReadinessItem = { label: string; done: boolean; href: string; detail?: string; critical?: boolean };

/** Launch checklist: everything that still needs real input before going live. */
export async function getLaunchReadiness(): Promise<ReadinessItem[]> {
  const settings = await getSettings();
  const [placeholderProjects, placeholderVideos, placeholderProfiles, realShowreel, realProjects, contentDrafts] = await Promise.all([
    db.project.count({ where: { isPlaceholder: true } }),
    db.video.count({ where: { isPlaceholder: true } }),
    db.profile.findMany({ where: { isPlaceholder: true }, select: { key: true, name: true } }),
    db.video.count({ where: { isShowreel: true, isPublished: true, isPlaceholder: false } }),
    db.project.count({ where: { isPublished: true, isPlaceholder: false } }),
    db.contentBlock.findMany({ where: { key: { startsWith: "legal." } }, select: { key: true, data: true } }),
  ]);

  const mediaKitUploaded = Boolean(settings.mediaKit.fileKey && (await statFile("private", settings.mediaKit.fileKey)));
  const legalDraft = contentDrafts.some((c) => JSON.stringify(c.data).includes("Draft — requires legal review"));
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";

  return [
    { label: "WhatsApp number", done: Boolean(settings.contact.whatsappNumber), href: "/admin/settings#contact", critical: true, detail: "WhatsApp buttons stay hidden until set." },
    { label: "Collaboration email", done: Boolean(settings.contact.email), href: "/admin/settings#contact", critical: true },
    { label: "Lead notification email", done: Boolean(settings.notifications.leadEmail || settings.contact.email), href: "/admin/settings#notifications", critical: true },
    { label: "SMTP email delivery configured", done: Boolean(process.env.SMTP_HOST), href: "/admin/email-log", critical: true, detail: "Set SMTP_* environment variables." },
    { label: "Real showreel added", done: realShowreel > 0, href: "/admin/videos", critical: true },
    { label: "Real, client-approved projects published", done: realProjects > 0, href: "/admin/projects", critical: true },
    { label: "Sample projects removed", done: placeholderProjects === 0, href: "/admin/projects", detail: `${placeholderProjects} sample project(s) remain.` },
    { label: "Sample videos removed", done: placeholderVideos === 0, href: "/admin/videos", detail: `${placeholderVideos} sample video(s) remain.` },
    {
      label: "Approved profile copy & photos",
      done: placeholderProfiles.length === 0,
      href: "/admin/profiles/harjot",
      detail: placeholderProfiles.length ? `Still marked sample: ${placeholderProfiles.map((p) => p.name).join(", ")}` : undefined,
    },
    { label: "Placeholder display switched off", done: !settings.display.showPlaceholders, href: "/admin/settings#display" },
    { label: "Media kit PDF uploaded", done: mediaKitUploaded, href: "/admin/media-kit" },
    { label: "Instagram profile links", done: Boolean(settings.social.harjotInstagram && settings.social.property1313Instagram), href: "/admin/settings#social" },
    { label: "Legal pages reviewed", done: !legalDraft, href: "/admin/content?page=Legal", detail: "Privacy, Terms and Disclaimer are marked as drafts." },
    { label: "Analytics connected (GA4 / GTM / Pixel)", done: Boolean(settings.analytics.ga4Id || settings.analytics.gtmId), href: "/admin/settings#analytics" },
    { label: "Production domain set", done: Boolean(siteUrl) && !siteUrl.includes("localhost"), href: "/admin/settings", detail: "Set NEXT_PUBLIC_SITE_URL." },
    { label: "Bot protection (Turnstile) keys", done: Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY), href: "/admin/settings" },
  ];
}
