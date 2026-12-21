import { createHash, randomBytes } from "node:crypto";
import { getSettings } from "@/lib/data";
import { db } from "@/lib/db";
import { checkBot, createLead, isSameOrigin, jsonError, limitSubmissions, resolveAttribution } from "@/lib/leads";
import { statFile } from "@/lib/storage";
import { botFieldsSchema, fieldErrors, mediaKitSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError(403, "This request could not be verified. Please reload the page and try again.");

  const limit = await limitSubmissions("lead-media-kit", 8, 900);
  if (!limit.ok) return jsonError(429, "Too many requests. Please wait a few minutes and try again.");

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return jsonError(400, "We couldn't read your submission. Please try again.");

  const bot = await checkBot(botFieldsSchema.catch({}).parse(body));
  if (!bot.ok) return bot.silent ? Response.json({ ok: true, code: "P13-RECEIVED", downloadUrl: null }) : jsonError(400, bot.message);

  const parsed = mediaKitSchema.safeParse(body);
  if (!parsed.success) return jsonError(422, "Please check the highlighted fields.", fieldErrors(parsed.error));
  const data = parsed.data;

  const settings = await getSettings();
  if (!settings.mediaKit.enabled) return jsonError(404, "The media kit is not available right now.");

  const attribution = await resolveAttribution(body.attribution, request);
  const fileAvailable = Boolean(settings.mediaKit.fileKey && (await statFile("private", settings.mediaKit.fileKey)));

  // One lead per person per day for media kit requests; repeat requests reuse it.
  const existing = await db.lead.findFirst({
    where: { type: "media_kit", email: data.email, createdAt: { gt: new Date(Date.now() - 86400_000) } },
    select: { id: true, code: true },
  });

  const lead =
    existing ??
    (await createLead({
      type: "media_kit",
      name: data.name,
      company: data.company,
      designation: data.designation || null,
      phone: data.phone,
      email: data.email,
      brand: data.brand || null,
      website: data.website || null,
      consent: data.consent,
      message: fileAvailable ? "Downloaded the media kit." : "Requested the media kit (no PDF uploaded yet — send manually).",
      ...attribution,
    }));

  const token = randomBytes(24).toString("base64url");
  await db.mediaKitDownload.create({
    data: {
      leadId: lead.id,
      name: data.name,
      company: data.company,
      designation: data.designation || null,
      email: data.email,
      phone: data.phone,
      brand: data.brand || null,
      website: data.website || null,
      utmSource: attribution.utmSource,
      utmMedium: attribution.utmMedium,
      utmCampaign: attribution.utmCampaign,
      utmContent: attribution.utmContent,
      utmTerm: attribution.utmTerm,
      referrer: attribution.referrer,
      landingPage: attribution.landingPage,
      tokenHash: fileAvailable ? createHash("sha256").update(token).digest("hex") : null,
    },
  });

  return Response.json({
    ok: true,
    code: lead.code,
    downloadUrl: fileAvailable ? `/api/media-kit/download?token=${token}` : null,
  });
}
