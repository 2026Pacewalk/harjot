import "server-only";
import { db } from "./db";
import { saveFile, verifyFileType } from "./storage";
import { instagramCode } from "./video";

// Instagram only returns the static embed markup (cover image + video file) to link-preview crawlers.
const UA = "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)";
const MAX_VIDEO_BYTES = 120 * 1024 * 1024;

const isInstagramCdn = (url: string) => {
  const host = new URL(url).hostname;
  return host.endsWith(".fbcdn.net") || host.endsWith(".cdninstagram.com");
};

/** Undoes the JSON/HTML escaping Instagram applies to URLs inside the embed page. */
function unescapeUrl(raw: string) {
  return raw
    .replace(/\\+\//g, "/")
    .replace(/\\+u0026/gi, "&")
    .replace(/\\+u0025/gi, "%")
    .replace(/&amp;/g, "&")
    .replace(/\\+$/, "");
}

async function fetchEmbed(postUrl: string) {
  const ig = instagramCode(postUrl);
  if (!ig) return null;
  const page = await fetch(`https://www.instagram.com/${ig.kind}/${ig.code}/embed/`, {
    headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!page.ok) return null;
  return { ig, html: await page.text() };
}

async function download(src: string, maxBytes: number, timeoutMs: number) {
  if (!isInstagramCdn(src)) return null;
  const res = await fetch(src, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) return null;
  const declared = Number(res.headers.get("content-length") || 0);
  if (declared > maxBytes) return null;
  const buffer = Buffer.from(await res.arrayBuffer());
  return buffer.length > maxBytes ? null : buffer;
}

/**
 * Copies a public reel/post cover image from Instagram's official embed page into
 * local media storage. Instagram CDN links expire, so the image is stored, not hotlinked.
 */
export async function importInstagramThumbnail(postUrl: string, uploadedById?: string): Promise<string | null> {
  try {
    const embed = await fetchEmbed(postUrl);
    if (!embed) return null;
    const match = embed.html.match(/class="EmbeddedMediaImage"[^>]*src="([^"]+)"/) ?? embed.html.match(/src="([^"]+)"[^>]*class="EmbeddedMediaImage"/);
    if (!match) return null;

    const buffer = await download(unescapeUrl(match[1]), 8 * 1024 * 1024, 15_000);
    if (!buffer) return null;
    const mimeType = verifyFileType(buffer, "cover.jpg", ["image/jpeg", "image/png", "image/webp"]);
    if (!mimeType) return null;

    const filename = `instagram-${embed.ig.code}.jpg`;
    const { key, url } = await saveFile({ data: buffer, visibility: "public", folder: "images", filename });
    await db.mediaAsset.create({ data: { kind: "image", filename, storageKey: key, url: url!, mimeType, size: buffer.length, title: `Instagram cover ${embed.ig.code}`, uploadedById } });
    return url;
  } catch (err) {
    console.error("[instagram thumbnail]", err);
    return null;
  }
}

/**
 * Copies a public reel's MP4 into local media storage so it plays in the site's own
 * player (Instagram's iframe is unreliable and its CDN links expire).
 */
export async function importInstagramVideo(postUrl: string, uploadedById?: string): Promise<string | null> {
  try {
    const embed = await fetchEmbed(postUrl);
    if (!embed) return null;
    const match = embed.html.match(/https?:(?:\\+\/|\/){2}[^"'\s<>]+?\.mp4[^"'\s<>]*/);
    if (!match) return null;

    const buffer = await download(unescapeUrl(match[0]), MAX_VIDEO_BYTES, 120_000);
    if (!buffer) return null;
    const mimeType = verifyFileType(buffer, "reel.mp4", ["video/mp4"]);
    if (!mimeType) return null;

    const filename = `instagram-${embed.ig.code}.mp4`;
    const { key, url } = await saveFile({ data: buffer, visibility: "public", folder: "videos", filename });
    await db.mediaAsset.create({ data: { kind: "video", filename, storageKey: key, url: url!, mimeType, size: buffer.length, title: `Instagram reel ${embed.ig.code}`, uploadedById } });
    return url;
  } catch (err) {
    console.error("[instagram video]", err);
    return null;
  }
}
