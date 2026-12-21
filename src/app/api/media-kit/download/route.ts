import { createHash } from "node:crypto";
import { Readable } from "node:stream";
import { cookies } from "next/headers";
import { ATTRIBUTION_COOKIE, parseAttributionCookie } from "@/lib/attribution";
import { getSettings } from "@/lib/data";
import { db } from "@/lib/db";
import { openFile, statFile } from "@/lib/storage";
import { siteUrl } from "@/lib/utils";

const TOKEN_TTL_MS = 24 * 3600_000;

export async function GET(request: Request) {
  const settings = await getSettings();
  const back = (reason: string) => Response.redirect(siteUrl(`/commercial-kit?mediaKit=${reason}#media-kit`), 303);

  if (!settings.mediaKit.enabled || !settings.mediaKit.fileKey) return back("unavailable");
  const stat = await statFile("private", settings.mediaKit.fileKey);
  if (!stat) return back("unavailable");

  if (settings.mediaKit.gateEnabled) {
    const token = new URL(request.url).searchParams.get("token");
    if (!token) return back("required");
    const record = await db.mediaKitDownload.findUnique({ where: { tokenHash: createHash("sha256").update(token).digest("hex") } });
    if (!record || Date.now() - record.createdAt.getTime() > TOKEN_TTL_MS) return back("expired");
    if (!record.downloadedAt) await db.mediaKitDownload.update({ where: { id: record.id }, data: { downloadedAt: new Date() } });
  } else {
    const attr = parseAttributionCookie((await cookies()).get(ATTRIBUTION_COOKIE)?.value);
    await db.mediaKitDownload.create({ data: { ...attr, downloadedAt: new Date() } }).catch(() => {});
  }

  const filename = (settings.mediaKit.fileName || "media-kit.pdf").replace(/[^\w.\-]+/g, "-");
  const stream = Readable.toWeb(openFile("private", settings.mediaKit.fileKey)) as ReadableStream;
  return new Response(stream, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(stat.size),
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
