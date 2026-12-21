import { LEAD_ATTACHMENT_TYPES, UPLOAD_LIMITS } from "@/lib/constants";
import { db } from "@/lib/db";
import { checkBot, createLead, isSameOrigin, jsonError, limitSubmissions, resolveAttribution } from "@/lib/leads";
import { removeFile, saveFile, verifyFileType } from "@/lib/storage";
import { botFieldsSchema, collaborationSchema, fieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError(403, "This request could not be verified. Please reload the page and try again.");

  const limit = await limitSubmissions("lead-collaboration", 6, 900);
  if (!limit.ok) return jsonError(429, "You've sent several requests in a short time. Please wait a few minutes and try again.");

  const declared = Number(request.headers.get("content-length") || 0);
  const maxBody = UPLOAD_LIMITS.leadFileBytes * UPLOAD_LIMITS.leadMaxFiles + 1024 * 1024;
  if (declared > maxBody) return jsonError(413, "The uploaded files are too large. Please keep each file under 15 MB.");

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError(400, "We couldn't read your submission. Please try again.");
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(String(form.get("payload") ?? "{}"));
  } catch {
    return jsonError(400, "We couldn't read your submission. Please try again.");
  }

  const bot = await checkBot(botFieldsSchema.catch({}).parse(payload));
  if (!bot.ok) {
    // Silently accept obvious bots so they learn nothing.
    return bot.silent ? Response.json({ ok: true, code: "P13-RECEIVED" }) : jsonError(400, bot.message);
  }

  const parsed = collaborationSchema.safeParse(payload);
  if (!parsed.success) return jsonError(422, "Please check the highlighted fields.", fieldErrors(parsed.error));
  const data = parsed.data;

  // Double-submission guard: same person, same type, within two minutes.
  const recent = await db.lead.findFirst({
    where: { type: "collaboration", email: data.email, createdAt: { gt: new Date(Date.now() - 120_000) } },
    select: { code: true },
  });
  if (recent) return Response.json({ ok: true, code: recent.code });

  // ── Files ────────────────────────────────────────────────
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > UPLOAD_LIMITS.leadMaxFiles) {
    return jsonError(400, `Please upload up to ${UPLOAD_LIMITS.leadMaxFiles} files.`, { files: "Too many files" });
  }

  const saved: { key: string; filename: string; mimeType: string; size: number }[] = [];
  try {
    for (const file of files) {
      if (file.size > UPLOAD_LIMITS.leadFileBytes) {
        throw new UploadError(413, `“${file.name}” is larger than 15 MB. Please compress it or share a link in the description.`);
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const mimeType = verifyFileType(buffer, file.name, LEAD_ATTACHMENT_TYPES);
      if (!mimeType) {
        throw new UploadError(415, `“${file.name}” isn't a supported file. Upload PDF, JPG, PNG, WEBP, DOCX or PPTX.`);
      }
      const { key } = await saveFile({ data: buffer, visibility: "private", folder: "leads", filename: file.name });
      saved.push({ key, filename: file.name.slice(0, 200), mimeType, size: file.size });
    }
  } catch (err) {
    await Promise.all(saved.map((s) => removeFile("private", s.key)));
    if (err instanceof UploadError) return jsonError(err.status, err.message, { files: err.message });
    console.error("[lead upload]", err);
    return jsonError(500, "Your files couldn't be uploaded. Please try again, or submit without files.");
  }

  // ── Lead ─────────────────────────────────────────────────
  try {
    const attribution = await resolveAttribution(payload.attribution, request);
    const lead = await createLead({
      type: /agency/i.test(data.industry ?? "") ? "agency" : "collaboration",
      name: data.name,
      company: data.company || null,
      designation: data.designation || null,
      phone: data.phone,
      whatsapp: data.whatsapp || null,
      email: data.email,
      brand: data.brand || null,
      website: data.website || null,
      instagram: data.instagram || null,
      industry: data.industry || null,
      collaborationType: data.collaborationType,
      campaignScope: data.campaignScope || null,
      projectName: data.projectName || null,
      location: data.location || null,
      shootLocation: data.shootLocation || null,
      preferredDate: data.preferredDate || null,
      timeline: data.timeline || null,
      deliverables: data.deliverables,
      goals: data.goals.join(", ") || null,
      budget: data.budget || null,
      message: data.description || null,
      consent: data.consent,
      ...attribution,
      attachments: { create: saved.map((s) => ({ filename: s.filename, storageKey: s.key, mimeType: s.mimeType, size: s.size })) },
    });
    return Response.json({ ok: true, code: lead.code });
  } catch (err) {
    await Promise.all(saved.map((s) => removeFile("private", s.key)));
    console.error("[lead create]", err);
    return jsonError(500, "We couldn't save your request. Please try again — your details are still in the form.");
  }
}

class UploadError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
