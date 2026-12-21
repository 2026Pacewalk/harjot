import { Readable } from "node:stream";
import { can, getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { openFile, statFile } from "@/lib/storage";

/** Streams a private lead attachment to signed-in users with lead access only. */
export async function GET(_request: Request, ctx: RouteContext<"/api/admin/attachments/[id]">) {
  const user = await getSessionUser();
  if (!user || !can(user.role, "leads")) return new Response("Unauthorized", { status: 401 });

  const { id } = await ctx.params;
  const attachment = await db.leadAttachment.findUnique({ where: { id } });
  if (!attachment) return new Response("Not found", { status: 404 });

  const stat = await statFile("private", attachment.storageKey);
  if (!stat) return new Response("File missing from storage", { status: 404 });

  const safeName = attachment.filename.replace(/[^\w.\- ]+/g, "_");
  return new Response(Readable.toWeb(openFile("private", attachment.storageKey)) as ReadableStream, {
    headers: {
      "Content-Type": attachment.mimeType,
      "Content-Length": String(stat.size),
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
