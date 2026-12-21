import "server-only";
import { randomInt } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import { ATTRIBUTION_COOKIE, mergeAttribution, parseAttributionCookie, sanitizeAttribution } from "./attribution";
import { campaignScopeLabel, collaborationTypeLabel, leadTypeLabel } from "./constants";
import { getSettings } from "./data";
import { db } from "./db";
import { renderEmail, sendEmail } from "./email";
import { clientIp, pruneRateLimits, rateLimit } from "./rate-limit";
import { siteUrl } from "./utils";

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export async function generateLeadCode() {
  const now = new Date();
  const date = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  for (let attempt = 0; attempt < 6; attempt++) {
    const suffix = Array.from({ length: 4 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");
    const code = `P13-${date}-${suffix}`;
    const exists = await db.lead.findUnique({ where: { code }, select: { id: true } });
    if (!exists) return code;
  }
  throw new Error("Could not generate a unique enquiry ID");
}

// ── Request guards ────────────────────────────────────────────

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin fetches from older browsers may omit it
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export type BotCheck = { ok: true } | { ok: false; silent: boolean; message: string };

/** Honeypot, time-trap and optional Cloudflare Turnstile. */
export async function checkBot(fields: { company_website?: string; startedAt?: number; turnstileToken?: string }): Promise<BotCheck> {
  if (fields.company_website) return { ok: false, silent: true, message: "spam" };
  if (fields.startedAt && Date.now() - fields.startedAt < 2500) return { ok: false, silent: true, message: "too fast" };

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (secret && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
    if (!fields.turnstileToken) return { ok: false, silent: false, message: "Please complete the security check." };
    try {
      const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: new URLSearchParams({ secret, response: fields.turnstileToken, remoteip: await clientIp() }),
      });
      const data = (await res.json()) as { success?: boolean };
      if (!data.success) return { ok: false, silent: false, message: "Security check failed. Please try again." };
    } catch {
      return { ok: false, silent: false, message: "Security check unavailable. Please try again shortly." };
    }
  }
  return { ok: true };
}

export async function limitSubmissions(bucket: string, limit = 5, windowSeconds = 600) {
  const ip = await clientIp();
  if (Math.random() < 0.05) void pruneRateLimits();
  return rateLimit(bucket, ip, limit, windowSeconds);
}

export async function resolveAttribution(bodyAttribution: unknown, request: Request) {
  const cookie = parseAttributionCookie((await cookies()).get(ATTRIBUTION_COOKIE)?.value);
  const attr = mergeAttribution(cookie, sanitizeAttribution(bodyAttribution));
  const sourcePage = request.headers.get("referer")?.slice(0, 300) ?? null;
  return { ...attr, sourcePage, userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null };
}

// ── Creation & notifications ──────────────────────────────────

export async function createLead(data: Omit<Prisma.LeadUncheckedCreateInput, "code">) {
  const code = await generateLeadCode();
  const lead = await db.lead.create({
    data: {
      ...data,
      code,
      consentAt: data.consent ? new Date() : null,
      statusHistory: { create: { toStatus: data.status ?? "new", note: "Lead created" } },
      activities: { create: { type: "created", detail: `${leadTypeLabel(data.type)} submitted` } },
    },
  });
  // Notifications must never fail or delay the visitor's submission beyond reason.
  await notifyNewLead(lead.id).catch((err) => console.error("[lead notify]", err));
  return lead;
}

export async function notifyNewLead(leadId: string) {
  const [lead, settings] = await Promise.all([
    db.lead.findUnique({ where: { id: leadId }, include: { package: { select: { title: true } } } }),
    getSettings(),
  ]);
  if (!lead) return;

  const adminTo = settings.notifications.leadEmail || settings.contact.email;
  if (adminTo) {
    const { html, text } = renderEmail({
      preheader: `${lead.name} · ${lead.company ?? lead.brand ?? ""}`,
      heading: `New ${leadTypeLabel(lead.type).toLowerCase()}`,
      intro: `Enquiry ${lead.code} was submitted on the collaboration website.`,
      rows: [
        ["Lead name", lead.name],
        ["Company / brand", [lead.company, lead.brand].filter(Boolean).join(" · ")],
        ["Phone", lead.phone],
        ["WhatsApp", lead.whatsapp],
        ["Email", lead.email],
        ["Collaboration type", collaborationTypeLabel(lead.collaborationType)],
        ["Campaign scope", campaignScopeLabel(lead.campaignScope)],
        ["Package", lead.package?.title],
        ["Location", lead.location],
        ["Budget", lead.budget],
        ["Campaign", [lead.utmSource, lead.utmMedium, lead.utmCampaign].filter(Boolean).join(" / ")],
      ],
      cta: { label: "Open in dashboard", href: siteUrl(`/admin/leads/${lead.id}`) },
    });
    await sendEmail({
      to: adminTo,
      subject: `New lead ${lead.code} — ${lead.company ?? lead.name}`,
      html,
      text,
      template: "admin_new_lead",
      leadId: lead.id,
      replyTo: lead.email ?? undefined,
    });
  }

  if (settings.notifications.autoReplyEnabled && lead.email) {
    const { html, text } = renderEmail({
      preheader: settings.notifications.autoReplySubject,
      heading: "Thank you for contacting the collaboration team.",
      intro: `Dear ${lead.name},\n\n${settings.notifications.autoReplyMessage}`,
      rows: [
        ["Enquiry ID", lead.code],
        ["Enquiry", leadTypeLabel(lead.type)],
      ],
      footer: `${settings.legal.collaborationDisclaimer}\nCollaboration Strategy & Production by PACEWALK`,
    });
    await sendEmail({
      to: lead.email,
      subject: settings.notifications.autoReplySubject,
      html,
      text,
      template: "visitor_acknowledgement",
      leadId: lead.id,
      replyTo: settings.contact.email || undefined,
    });
  }
}

export function jsonError(status: number, message: string, errors?: Record<string, string>) {
  return Response.json({ ok: false, message, errors }, { status });
}
