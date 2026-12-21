import { z } from "zod";
import { BUDGET_RANGES, CAMPAIGN_SCOPES, CAMPAIGN_TIMELINES, COLLABORATION_TYPES } from "./constants";

// Shared by client-side step validation and server-side route handlers.

const req = (label: string, max = 160) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

const opt = (max = 300) => z.string().trim().max(max, "Too long").optional().or(z.literal(""));

export const phoneSchema = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .refine((v) => /^\+?[\d\s\-().]+$/.test(v), "Use digits only, e.g. +91 98765 43210")
  .refine((v) => {
    const digits = v.replace(/\D/g, "").length;
    return digits >= 10 && digits <= 15;
  }, "Enter a valid phone number with 10–15 digits");

const optionalPhone = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine((v) => !v || (/^\+?[\d\s\-().]+$/.test(v) && v.replace(/\D/g, "").length >= 10 && v.replace(/\D/g, "").length <= 15), "Enter a valid WhatsApp number");

export const emailSchema = z.string().trim().min(1, "Email is required").pipe(z.email("Enter a valid email address")).transform((v) => v.toLowerCase());

const website = z
  .string()
  .trim()
  .max(200)
  .optional()
  .or(z.literal(""))
  .refine((v) => !v || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([/?#].*)?$/i.test(v), "Enter a valid website, e.g. yourbrand.com");

const instagram = z
  .string()
  .trim()
  .max(200)
  .optional()
  .or(z.literal(""))
  .refine((v) => !v || /^@?[\w.]{1,30}$/.test(v) || /instagram\.com\//i.test(v), "Enter an Instagram handle or profile URL");

const consent = z.literal(true, { error: "Please agree to be contacted about your enquiry" });

const collabTypeValues = COLLABORATION_TYPES.map((t) => t.value) as [string, ...string[]];
const scopeValues = CAMPAIGN_SCOPES.map((t) => t.value) as [string, ...string[]];

// ── Multi-step collaboration form ─────────────────────────────

// Only name, mobile, email, format and consent are required — everything else is optional.
export const collabStepSchemas = {
  contact: z.object({
    name: req("Full name", 120),
    company: opt(160),
    phone: phoneSchema,
    email: emailSchema,
    industry: opt(120),
  }),
  project: z.object({
    collaborationType: z.enum(collabTypeValues, { error: "Choose a collaboration format" }),
    location: opt(160),
    timeline: z.enum(CAMPAIGN_TIMELINES).optional().or(z.literal("")),
    budget: z.enum(BUDGET_RANGES).optional().or(z.literal("")),
    description: opt(4000),
  }),
  details: z.object({
    designation: opt(120),
    whatsapp: optionalPhone,
    brand: opt(160),
    website,
    instagram,
    projectName: opt(160),
    shootLocation: opt(160),
    preferredDate: opt(40),
    campaignScope: z.enum(scopeValues).optional().or(z.literal("")),
    deliverables: z.array(z.string().max(80)).max(20).default([]),
    goals: z.array(z.string().max(80)).max(20).default([]),
    consent,
  }),
} as const;

export type CollabStepKey = keyof typeof collabStepSchemas;

export const collaborationSchema = collabStepSchemas.contact.extend(collabStepSchemas.project.shape).extend(collabStepSchemas.details.shape);

export type CollaborationInput = z.input<typeof collaborationSchema>;

// ── Request commercials ──────────────────────────────────────

export const commercialSchema = z.object({
  name: req("Name", 120),
  company: req("Company", 160),
  designation: opt(120),
  phone: phoneSchema,
  whatsapp: optionalPhone,
  email: emailSchema,
  website,
  instagram,
  industry: opt(120),
  projectName: opt(160),
  location: opt(160),
  collaborationType: z.enum(collabTypeValues).optional().or(z.literal("")),
  campaignDate: opt(40),
  budget: z.enum(BUDGET_RANGES).optional().or(z.literal("")),
  message: opt(3000),
  packageSlug: opt(80),
  consent,
});

// ── Media kit gate ───────────────────────────────────────────

export const mediaKitSchema = z.object({
  name: req("Name", 120),
  company: req("Company", 160),
  designation: opt(120),
  phone: phoneSchema,
  email: emailSchema,
  brand: opt(160),
  website,
  consent,
});

// ── Bot protection fields present on every public form ───────

export const botFieldsSchema = z.object({
  /** Honeypot. Hidden from humans; must stay empty. */
  // Accept any value here — checkBot() treats a filled honeypot as spam.
  company_website: z.string().max(2000).optional(),
  /** Epoch ms when the form was rendered. */
  startedAt: z.coerce.number().optional(),
  turnstileToken: z.string().optional(),
});

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
