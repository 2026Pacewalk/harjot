import { revalidatePath } from "next/cache";
import { can, getSessionUser } from "@/lib/auth";
import { UPLOAD_LIMITS } from "@/lib/constants";
import { getSettings } from "@/lib/data";
import { db } from "@/lib/db";
import { isSameOrigin } from "@/lib/leads";
import { removeFile, saveFile, verifyFileType } from "@/lib/storage";

/** Uploads the media kit PDF into private storage (served only via the gated download route). */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !can(user.role, "commercial")) return Response.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  if (!isSameOrigin(request)) return Response.json({ ok: false, message: "Invalid origin" }, { status: 403 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || !file.size) return Response.json({ ok: false, message: "Choose a PDF." }, { status: 400 });
  if (file.size > UPLOAD_LIMITS.pdfBytes) return Response.json({ ok: false, message: "PDF must be under 40 MB." }, { status: 413 });

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!verifyFileType(buffer, file.name, ["application/pdf"])) return Response.json({ ok: false, message: "That file isn't a valid PDF." }, { status: 415 });

  const settings = await getSettings();
  const { key } = await saveFile({ data: buffer, visibility: "private", folder: "media-kit", filename: file.name });
  if (settings.mediaKit.fileKey) await removeFile("private", settings.mediaKit.fileKey);

  const value = { ...settings.mediaKit, fileKey: key, lastUpdatedLabel: `Updated ${new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}` };
  await db.setting.upsert({ where: { key: "mediaKit" }, create: { key: "mediaKit", value }, update: { value } });
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
