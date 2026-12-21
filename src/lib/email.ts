import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { db } from "./db";

let transporter: Transporter | null | undefined;

function getTransporter() {
  if (transporter !== undefined) return transporter;
  if (!process.env.SMTP_HOST) {
    transporter = null;
    return null;
  }
  const port = Number(process.env.SMTP_PORT || 587);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transporter;
}

export async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
  template: string;
  leadId?: string;
  replyTo?: string;
}) {
  const recipients = opts.to
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!recipients.length) return { status: "skipped" as const };

  const t = getTransporter();
  let status: "sent" | "skipped" | "failed" = "skipped";
  let error: string | null = t ? null : "SMTP not configured";

  if (t) {
    try {
      await t.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: recipients.join(", "),
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
        replyTo: opts.replyTo,
      });
      status = "sent";
    } catch (err) {
      status = "failed";
      error = err instanceof Error ? err.message.slice(0, 500) : "Unknown error";
      console.error("[email]", err);
    }
  }

  await db.emailLog
    .create({
      data: { to: recipients.join(", "), subject: opts.subject, template: opts.template, status, error, leadId: opts.leadId },
    })
    .catch(() => {});

  return { status };
}

const esc = (v: unknown) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Minimal, client-safe transactional email layout. */
export function renderEmail(opts: {
  preheader?: string;
  heading: string;
  intro?: string;
  rows?: [string, string | null | undefined][];
  cta?: { label: string; href: string };
  footer?: string;
}) {
  const rows = (opts.rows ?? []).filter(([, v]) => v);
  const html = `<!doctype html><html><body style="margin:0;background:#F7F5F0;font-family:Helvetica,Arial,sans-serif;color:#111">
<span style="display:none;max-height:0;overflow:hidden">${esc(opts.preheader ?? "")}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F5F0;padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid #E7E2D9">
<tr><td style="padding:28px 32px 8px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#9C7A4E">Property1313 × Harjot Singh Bains</td></tr>
<tr><td style="padding:0 32px 8px;font-family:Georgia,serif;font-size:28px;line-height:1.2">${esc(opts.heading)}</td></tr>
${opts.intro ? `<tr><td style="padding:8px 32px 16px;font-size:15px;line-height:1.6;color:#333">${esc(opts.intro).replace(/\n/g, "<br>")}</td></tr>` : ""}
${
  rows.length
    ? `<tr><td style="padding:8px 32px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E7E2D9">${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:10px 0;border-bottom:1px solid #E7E2D9;font-size:12px;color:#6F6F6F;width:38%;vertical-align:top">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid #E7E2D9;font-size:14px;color:#111">${esc(v).replace(/\n/g, "<br>")}</td></tr>`,
        )
        .join("")}</table></td></tr>`
    : ""
}
${opts.cta ? `<tr><td style="padding:8px 32px 28px"><a href="${esc(opts.cta.href)}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:14px 22px;font-size:12px;letter-spacing:.14em;text-transform:uppercase">${esc(opts.cta.label)}</a></td></tr>` : ""}
<tr><td style="padding:18px 32px;border-top:1px solid #E7E2D9;font-size:12px;color:#6F6F6F">${esc(opts.footer ?? "Collaboration Strategy & Production by PACEWALK")}</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    opts.heading,
    opts.intro,
    ...rows.map(([k, v]) => `${k}: ${v}`),
    opts.cta ? `${opts.cta.label}: ${opts.cta.href}` : "",
    opts.footer ?? "Collaboration Strategy & Production by PACEWALK",
  ]
    .filter(Boolean)
    .join("\n\n");

  return { html, text };
}
