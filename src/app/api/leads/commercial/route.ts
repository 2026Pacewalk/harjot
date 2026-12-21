import { db } from "@/lib/db";
import { checkBot, createLead, isSameOrigin, jsonError, limitSubmissions, resolveAttribution } from "@/lib/leads";
import { botFieldsSchema, commercialSchema, fieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError(403, "This request could not be verified. Please reload the page and try again.");

  const limit = await limitSubmissions("lead-commercial", 6, 900);
  if (!limit.ok) return jsonError(429, "You've sent several requests in a short time. Please wait a few minutes and try again.");

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return jsonError(400, "We couldn't read your submission. Please try again.");

  const bot = await checkBot(botFieldsSchema.catch({}).parse(body));
  if (!bot.ok) return bot.silent ? Response.json({ ok: true, code: "P13-RECEIVED" }) : jsonError(400, bot.message);

  const parsed = commercialSchema.safeParse(body);
  if (!parsed.success) return jsonError(422, "Please check the highlighted fields.", fieldErrors(parsed.error));
  const data = parsed.data;

  const recent = await db.lead.findFirst({
    where: { type: "commercial", email: data.email, createdAt: { gt: new Date(Date.now() - 120_000) } },
    select: { code: true },
  });
  if (recent) return Response.json({ ok: true, code: recent.code });

  const pkg = data.packageSlug
    ? await db.commercialPackage.findFirst({ where: { slug: data.packageSlug, isActive: true }, select: { id: true } })
    : null;

  try {
    const lead = await createLead({
      type: "commercial",
      name: data.name,
      company: data.company,
      designation: data.designation || null,
      phone: data.phone,
      whatsapp: data.whatsapp || null,
      email: data.email,
      website: data.website || null,
      instagram: data.instagram || null,
      industry: data.industry || null,
      projectName: data.projectName || null,
      location: data.location || null,
      collaborationType: data.collaborationType || null,
      preferredDate: data.campaignDate || null,
      budget: data.budget || null,
      message: data.message || null,
      consent: data.consent,
      packageId: pkg?.id ?? null,
      ...(await resolveAttribution(body.attribution, request)),
    });
    return Response.json({ ok: true, code: lead.code });
  } catch (err) {
    console.error("[commercial lead]", err);
    return jsonError(500, "We couldn't save your request. Please try again.");
  }
}
