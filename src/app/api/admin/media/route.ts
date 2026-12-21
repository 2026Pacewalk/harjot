import { can, getSessionUser } from "@/lib/auth";
import { UPLOAD_LIMITS } from "@/lib/constants";
import { db } from "@/lib/db";
import { isSameOrigin } from "@/lib/leads";
import { mediaKindFor, saveFile, verifyFileType } from "@/lib/storage";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const DOC_TYPES = ["application/pdf"];

/**
 * Admin media upload (images, videos, PDFs) into the public media store.
 * Note: large video uploads are buffered in memory. For production-scale video,
 * switch to direct-to-bucket (presigned) uploads in src/lib/storage.ts.
 */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !(can(user.role, "content") || can(user.role, "settings"))) return Response.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  if (!isSameOrigin(request)) return Response.json({ ok: false, message: "Invalid origin" }, { status: 403 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ ok: false, message: "Upload could not be read." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return Response.json({ ok: false, message: "Choose a file to upload." }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const mime = verifyFileType(buffer, file.name, [...IMAGE_TYPES, ...VIDEO_TYPES, ...DOC_TYPES]);
  if (!mime) return Response.json({ ok: false, message: "Unsupported file. Upload JPG, PNG, WEBP, AVIF, GIF, MP4, WEBM, MOV or PDF." }, { status: 415 });

  const limit = mime.startsWith("image/") ? UPLOAD_LIMITS.imageBytes : mime.startsWith("video/") ? UPLOAD_LIMITS.videoBytes : UPLOAD_LIMITS.pdfBytes;
  if (file.size > limit) return Response.json({ ok: false, message: `File too large. Limit is ${Math.round(limit / 1024 / 1024)} MB for this type.` }, { status: 413 });

  const kind = mediaKindFor(mime);
  const { key, url } = await saveFile({ data: buffer, visibility: "public", folder: kind === "image" ? "images" : kind === "video" ? "videos" : "documents", filename: file.name });

  const asset = await db.mediaAsset.create({
    data: {
      kind: String(form.get("kind") ?? "") === "logo" ? "logo" : kind,
      filename: file.name.slice(0, 200),
      storageKey: key,
      url: url!,
      mimeType: mime,
      size: file.size,
      alt: String(form.get("alt") ?? "").slice(0, 300) || null,
      title: String(form.get("title") ?? "").slice(0, 200) || null,
      uploadedById: user.id,
    },
  });

  return Response.json({ ok: true, id: asset.id, url: asset.url, mimeType: mime });
}
