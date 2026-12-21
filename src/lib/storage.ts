import "server-only";
import { randomBytes } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Storage adapter — local disk implementation.
 *
 * public/  → served at /media/<key> with long-lived caching
 * private/ → never served directly; admin-only route streams files after auth
 *
 * To move to S3 / Cloudflare R2 / Supabase Storage, re-implement these four
 * functions (save, open, remove, statFile) and keep the same key format.
 */

export type Visibility = "public" | "private";

// turbopackIgnore: this runtime path must not make the build trace the whole project.
const ROOT = path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.STORAGE_DIR || "./storage");

function resolveKey(visibility: Visibility, key: string) {
  const base = path.join(ROOT, visibility);
  const full = path.resolve(base, key);
  if (!full.startsWith(base + path.sep)) throw new Error("Invalid storage key");
  return full;
}

export function safeFilename(name: string) {
  const ext = path.extname(name).toLowerCase().replace(/[^a-z0-9.]/g, "").slice(0, 8);
  const stem = path
    .basename(name, path.extname(name))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${stem || "file"}${ext}`;
}

export async function saveFile(opts: {
  data: Buffer;
  visibility: Visibility;
  folder: string;
  filename: string;
}) {
  const now = new Date();
  const key = [
    opts.folder.replace(/[^a-z0-9-]/gi, ""),
    String(now.getFullYear()),
    String(now.getMonth() + 1).padStart(2, "0"),
    `${randomBytes(6).toString("hex")}-${safeFilename(opts.filename)}`,
  ].join("/");
  const full = resolveKey(opts.visibility, key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, opts.data);
  return { key, url: opts.visibility === "public" ? `/media/${key}` : null };
}

export async function statFile(visibility: Visibility, key: string) {
  try {
    const s = await stat(resolveKey(visibility, key));
    return s.isFile() ? s : null;
  } catch {
    return null;
  }
}

export function openFile(visibility: Visibility, key: string, range?: { start: number; end: number }) {
  return createReadStream(resolveKey(visibility, key), range);
}

export async function removeFile(visibility: Visibility, key: string) {
  await unlink(resolveKey(visibility, key)).catch(() => {});
}

/** Key of a public URL produced by saveFile, or null for external URLs. */
export function keyFromPublicUrl(url?: string | null) {
  if (!url?.startsWith("/media/")) return null;
  return url.slice("/media/".length);
}

// ── Content sniffing ────────────────────────────────────────
// Declared MIME types and extensions are client-controlled; check magic bytes.

export function sniffMime(buf: Buffer): string | null {
  const b = buf.subarray(0, 16);
  const hex = b.toString("hex");
  if (hex.startsWith("ffd8ff")) return "image/jpeg";
  if (hex.startsWith("89504e470d0a1a0a")) return "image/png";
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  if (b.subarray(0, 6).toString() === "GIF87a" || b.subarray(0, 6).toString() === "GIF89a") return "image/gif";
  if (b.subarray(0, 5).toString() === "%PDF-") return "application/pdf";
  if (b.subarray(4, 8).toString() === "ftyp") {
    const brand = b.subarray(8, 12).toString();
    if (brand.startsWith("avif") || brand.startsWith("avis")) return "image/avif";
    if (brand.startsWith("qt")) return "video/quicktime";
    return "video/mp4";
  }
  if (hex.startsWith("1a45dfa3")) return "video/webm";
  if (hex.startsWith("504b0304")) return "application/zip"; // docx / pptx / xlsx containers
  return null;
}

const OFFICE_TYPES: Record<string, string> = {
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

/**
 * Returns the verified MIME type if the file content matches one of `allowed`,
 * otherwise null. Office documents are ZIP containers identified by extension.
 */
export function verifyFileType(buf: Buffer, filename: string, allowed: readonly string[]) {
  const sniffed = sniffMime(buf);
  if (!sniffed) return null;
  if (sniffed === "application/zip") {
    const officeType = OFFICE_TYPES[path.extname(filename).toLowerCase()];
    return officeType && allowed.includes(officeType) ? officeType : null;
  }
  return allowed.includes(sniffed) ? sniffed : null;
}

export function mediaKindFor(mime: string) {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime === "application/pdf") return "pdf";
  return "document";
}
