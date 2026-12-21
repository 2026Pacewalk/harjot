"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import {
  BUDGET_RANGES,
  CAMPAIGN_SCOPES,
  CAMPAIGN_TIMELINES,
  COLLABORATION_TYPES,
  DELIVERABLE_OPTIONS,
  GOAL_OPTIONS,
  INDUSTRY_OPTIONS,
  UPLOAD_LIMITS,
  collaborationTypeLabel,
} from "@/lib/constants";
import { postForm } from "@/lib/submit";
import { cn } from "@/lib/utils";
import { collabStepSchemas, fieldErrors, type CollabStepKey } from "@/lib/validation";
import { Button } from "../ui/button";
import { Check, Close, FileIcon, Plus, Upload } from "../ui/icons";
import { BotFields, ChipGroup, FormAlert, SelectField, TextAreaField, TextField } from "./fields";

const STEPS: { key: CollabStepKey; title: string; intro: string }[] = [
  { key: "contact", title: "About you", intro: "Just the essentials — we'll take it from here." },
  { key: "project", title: "Your project", intro: "Pick a format and tell us a little about it." },
  { key: "details", title: "Send", intro: "Add extra details if you like, then send your request." },
];

type Values = {
  name: string;
  company: string;
  phone: string;
  email: string;
  industry: string;
  collaborationType: string;
  location: string;
  timeline: string;
  budget: string;
  description: string;
  designation: string;
  whatsapp: string;
  brand: string;
  website: string;
  instagram: string;
  projectName: string;
  shootLocation: string;
  preferredDate: string;
  campaignScope: string;
  deliverables: string[];
  goals: string[];
  consent: boolean;
};

const EMPTY: Values = {
  name: "",
  company: "",
  phone: "",
  email: "",
  industry: "",
  collaborationType: "",
  location: "",
  timeline: "",
  budget: "",
  description: "",
  designation: "",
  whatsapp: "",
  brand: "",
  website: "",
  instagram: "",
  projectName: "",
  shootLocation: "",
  preferredDate: "",
  campaignScope: "",
  deliverables: [],
  goals: [],
  consent: false,
};

const OPTIONAL_DETAIL_KEYS = Object.keys(collabStepSchemas.details.shape).filter((k) => k !== "consent");

const DRAFT_KEY = "p13_collab_draft_v2";
const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.docx,.pptx";
const ALLOWED_EXT = ACCEPT.split(",");

/**
 * Restores an in-progress draft from sessionStorage (browser convenience only —
 * nothing is stored server-side until submit). This component renders client-side
 * inside a Suspense boundary, so reading storage in the initializer is safe.
 */
function loadDraft(type: string | null) {
  let values: Values = { ...EMPTY };
  let step = 0;
  let restored = false;
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as { values?: Partial<Values>; step?: number };
        values = { ...values, ...draft.values, consent: false };
        if (typeof draft.step === "number") step = Math.max(0, Math.min(draft.step, STEPS.length - 1));
        restored = Object.values(draft.values ?? {}).some((v) => (Array.isArray(v) ? v.length : v));
      }
    } catch {
      // ignore corrupt drafts
    }
  }
  if (type && COLLABORATION_TYPES.some((t) => t.value === type)) values.collaborationType = type;
  return { values, step, restored };
}

type FormatInfo = { key: string; title: string; summary: string };

export function CollaborationForm({ posters = [], formats = [] }: { posters?: { url: string }[]; formats?: FormatInfo[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [initial] = useState(() => loadDraft(params.get("type")));
  const [values, setValues] = useState<Values>(initial.values);
  const [files, setFiles] = useState<File[]>([]);
  const [step, setStep] = useState(initial.step);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [restored, setRestored] = useState(initial.restored);
  const [started, setStarted] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const startedAt = useRef<number>(0);
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ values: { ...values, consent: false }, step }));
    } catch {
      // ignore
    }
  }, [values, step]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    const top = formRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollBy({ top: top - 110, behavior: "smooth" });
  }, [step]);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
    if (!started) {
      setStarted(true);
      track("form_start", { form: "collaboration" });
    }
  };

  const input = (key: keyof Values) => ({
    name: key,
    value: values[key] as string,
    error: errors[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(key, e.target.value as never),
  });

  const showErrors = (errs: Record<string, string>) => {
    setErrors(errs);
    if (Object.keys(errs).some((k) => OPTIONAL_DETAIL_KEYS.includes(k) || k === "files")) setMoreOpen(true);
    window.setTimeout(() => formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus(), 0);
  };

  const validateStep = (index: number) => {
    const result = collabStepSchemas[STEPS[index].key].safeParse(values);
    if (result.success) {
      setErrors({});
      return true;
    }
    showErrors(fieldErrors(result.error));
    return false;
  };

  const next = () => {
    if (!validateStep(step)) return;
    setMessage(null);
    track("form_step", { form: "collaboration", step: step + 1, name: STEPS[step].title });
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const back = () => {
    setErrors({});
    setMessage(null);
    setStep((s) => Math.max(s - 1, 0));
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const problems: string[] = [];
    const accepted = Array.from(list).filter((f) => {
      const ext = `.${f.name.split(".").pop()?.toLowerCase()}`;
      if (!ALLOWED_EXT.includes(ext)) {
        problems.push(`“${f.name}” isn't a supported file type.`);
        return false;
      }
      if (f.size > UPLOAD_LIMITS.leadFileBytes) {
        problems.push(`“${f.name}” is larger than 15 MB.`);
        return false;
      }
      return true;
    });
    if (files.length + accepted.length > UPLOAD_LIMITS.leadMaxFiles) problems.push(`Up to ${UPLOAD_LIMITS.leadMaxFiles} files can be attached.`);
    setFiles([...files, ...accepted].slice(0, UPLOAD_LIMITS.leadMaxFiles));
    setErrors((e) => ({ ...e, files: problems.join(" ") }));
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      next();
      return;
    }
    if (pending) return;

    for (let i = 0; i < STEPS.length; i++) {
      if (!validateStep(i)) {
        setStep(i);
        setMessage("Please complete the highlighted fields.");
        return;
      }
    }

    const fd = new FormData(e.currentTarget);
    const payload = {
      ...values,
      company_website: fd.get("company_website") ?? "",
      startedAt: startedAt.current,
      turnstileToken: fd.get("cf-turnstile-response") ?? undefined,
    };
    const body = new FormData();
    body.append("payload", JSON.stringify(payload));
    files.forEach((f) => body.append("files", f, f.name));

    setPending(true);
    setMessage(null);
    const result = await postForm<{ code: string }>("/api/leads/collaboration", body);
    setPending(false);

    if (!result.ok) {
      setMessage(result.message);
      if (result.errors) {
        const firstKey = Object.keys(result.errors)[0];
        const stepIndex = STEPS.findIndex((s) => firstKey in collabStepSchemas[s.key].shape);
        setStep(stepIndex >= 0 ? stepIndex : STEPS.length - 1);
        showErrors(result.errors);
      }
      return;
    }

    track("form_submit", { form: "collaboration", type: values.collaborationType });
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    router.push(`/thank-you?id=${encodeURIComponent(result.code)}&type=collaboration`);
  }

  const current = STEPS[step];
  const progress = Math.round(((step + 1) / STEPS.length) * 100);
  const formatSummary = (key: string) => formats.find((f) => f.key === key)?.summary;
  const extrasFilled = OPTIONAL_DETAIL_KEYS.filter((k) => {
    const v = values[k as keyof Values];
    return Array.isArray(v) ? v.length : Boolean(v);
  }).length + (files.length ? 1 : 0);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* ── Live brief (desktop) ─────────────────────────────── */}
      <aside className="hidden lg:col-span-4 lg:block" aria-label="Your brief so far">
        <div className="sticky top-28 overflow-hidden border border-white/12 bg-white/[0.04] text-ivory backdrop-blur">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <span className="eyebrow !text-[0.6rem] text-bronze-soft">Your brief</span>
            <span className="text-xs tabular-nums text-white/50">
              Step {step + 1} / {STEPS.length}
            </span>
          </div>
          <div className="h-0.5 bg-white/10">
            <div className="h-full bg-bronze-soft transition-[width] duration-700 ease-[var(--ease-editorial)]" style={{ width: `${progress}%` }} />
          </div>
          <div className="px-6 py-6">
            <p className="font-display text-[2rem] leading-[1.05]">{values.company || values.name || <span className="text-white/25">Your name</span>}</p>
            <p className="mt-1 text-sm text-white/55">{[values.company ? values.name : "", values.email].filter(Boolean).join(" · ") || "Contact details"}</p>
            <dl className="mt-6 space-y-3 text-sm">
              <BriefRow label="Format" value={collaborationTypeLabel(values.collaborationType)} />
              <BriefRow label="Location" value={values.location} />
              <BriefRow label="Timeline" value={values.timeline} />
              <BriefRow label="Budget" value={values.budget} />
              <BriefRow label="Extras" value={extrasFilled ? `${extrasFilled} added` : ""} />
            </dl>
          </div>
          <ol className="border-t border-white/10 px-6 py-5">
            {STEPS.map((s, i) => (
              <li key={s.key}>
                <button
                  type="button"
                  disabled={i > step}
                  onClick={() => i < step && setStep(i)}
                  className={cn("flex w-full items-center gap-3 py-1.5 text-left text-sm transition-colors", i === step ? "text-ivory" : i < step ? "text-white/60 hover:text-ivory" : "text-white/25")}
                >
                  <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border text-[0.6rem] tabular-nums", i < step ? "border-bronze-soft bg-bronze-soft text-ink" : i === step ? "border-ivory" : "border-white/20")}>
                    {i < step ? <Check size={11} /> : i + 1}
                  </span>
                  {s.title}
                </button>
              </li>
            ))}
          </ol>
          <p className="border-t border-white/10 px-6 py-4 text-xs text-white/40">
            Required: name, mobile, email and format. <span className="text-white/60">Everything else is optional.</span>
          </p>
        </div>
      </aside>

      {/* ── Form sheet ───────────────────────────────────────── */}
      <form
        ref={formRef}
        method="post"
        noValidate
        onSubmit={submit}
        className="relative overflow-hidden bg-ivory text-ink shadow-[0_60px_120px_-50px_rgba(0,0,0,0.8)] lg:col-span-8"
        data-hide-sticky
        aria-describedby="form-progress"
      >
        <div className="h-1 bg-mist" aria-hidden>
          <div className="h-full bg-ink transition-[width] duration-700 ease-[var(--ease-editorial)]" style={{ width: `${progress}%` }} />
        </div>

        <div className="relative border-b border-line px-5 pb-6 pt-7 sm:px-8 md:px-12 md:pt-9">
          <span aria-hidden className="pointer-events-none absolute -top-4 right-5 font-display text-[6.5rem] leading-none text-transparent [-webkit-text-stroke:1px_rgba(140,107,66,0.35)] md:right-10 md:text-[9rem]">
            {step + 1}/{STEPS.length}
          </span>
          <ol id="form-progress" className="relative flex items-center gap-2" aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s.key} className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={i > step}
                  onClick={() => i < step && setStep(i)}
                  aria-current={i === step ? "step" : undefined}
                  aria-label={`Step ${i + 1}: ${s.title}`}
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full border text-[0.7rem] font-semibold tabular-nums transition-colors",
                    i === step ? "border-ink bg-ink text-ivory" : i < step ? "border-ink bg-ivory text-ink hover:bg-mist" : "border-line text-stone/60",
                  )}
                >
                  {i < step ? <Check size={12} /> : i + 1}
                </button>
                {i < STEPS.length - 1 ? <span className={cn("h-px w-6 sm:w-10", i < step ? "bg-ink" : "bg-line")} aria-hidden /> : null}
              </li>
            ))}
          </ol>
          <h2 ref={headingRef} tabIndex={-1} key={current.key} className="relative mt-6 animate-[rise_.6s_var(--ease-editorial)_both] font-display text-[2.5rem] leading-none outline-none md:text-[3.2rem]">
            {current.title}
          </h2>
          <p className="relative mt-2 text-stone">{current.intro}</p>
        </div>

        <div key={current.key} className="animate-[rise_.6s_var(--ease-editorial)_both] px-5 py-8 sm:px-8 md:px-12 md:py-10">
          {restored && step === 0 ? (
            <div className="mb-6">
              <FormAlert tone="info">
                We restored the details you entered earlier.{" "}
                <button
                  type="button"
                  className="underline underline-offset-4"
                  onClick={() => {
                    setValues(EMPTY);
                    setRestored(false);
                  }}
                >
                  Start over
                </button>
              </FormAlert>
            </div>
          ) : null}

          {current.key === "contact" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Full name" required autoComplete="name" {...input("name")} />
              <TextField label="Company" autoComplete="organization" {...input("company")} />
              <TextField label="Mobile" type="tel" inputMode="tel" required autoComplete="tel" placeholder="+91 98765 43210" {...input("phone")} />
              <TextField label="Email" type="email" inputMode="email" required autoComplete="email" {...input("email")} />
              <SelectField label="Industry" options={INDUSTRY_OPTIONS} className="sm:col-span-2" {...input("industry")} />
            </div>
          )}

          {current.key === "project" && (
            <div className="space-y-9">
              <fieldset>
                <legend className="text-[0.8rem] font-semibold">
                  Choose a format <span className="text-bronze-ink">*</span>
                </legend>
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                  {COLLABORATION_TYPES.map((t, i) => {
                    const checked = values.collaborationType === t.value;
                    const poster = posters.length ? posters[i % posters.length] : null;
                    return (
                      <label key={t.value} className="cursor-pointer">
                        <input type="radio" name="collaborationType" value={t.value} checked={checked} onChange={() => set("collaborationType", t.value)} className="peer sr-only" />
                        <span
                          className={cn(
                            "relative flex aspect-[4/3] flex-col justify-end overflow-hidden bg-ink p-3 text-ivory transition-all duration-500 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bronze sm:aspect-[16/10] sm:p-4",
                            checked ? "ring-2 ring-bronze ring-offset-2 ring-offset-ivory" : "hover:-translate-y-0.5",
                          )}
                        >
                          {poster ? (
                            <Image src={poster.url} alt="" fill sizes="(min-width: 640px) 30vw, 45vw" quality={60} className={cn("object-cover transition-all duration-700", checked ? "scale-105 opacity-80" : "opacity-45")} />
                          ) : null}
                          <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" aria-hidden />
                          <span
                            className={cn("absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full border transition-all", checked ? "border-bronze-soft bg-bronze-soft text-ink" : "border-white/40 text-transparent")}
                            aria-hidden
                          >
                            <Check size={12} />
                          </span>
                          <span className="relative font-display text-[1.3rem] leading-none sm:text-[1.6rem]">{t.label}</span>
                          {formatSummary(t.value) ? <span className="relative mt-1.5 line-clamp-2 hidden text-xs text-white/70 sm:block">{formatSummary(t.value)}</span> : null}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {errors.collaborationType ? (
                  <p className="mt-3 text-xs font-medium text-danger" role="alert">
                    {errors.collaborationType}
                  </p>
                ) : null}
              </fieldset>

              <TextField label="Project location" placeholder="City / area" {...input("location")} />
              <Tiles legend="Timeline" name="timeline" options={CAMPAIGN_TIMELINES.map((t) => ({ value: t, label: t }))} value={values.timeline} onChange={(v) => set("timeline", v)} />
              <Tiles
                legend="Budget range"
                large
                name="budget"
                options={BUDGET_RANGES.map((b) => ({ value: b, label: b }))}
                value={values.budget}
                onChange={(v) => set("budget", v)}
                hint="Helps us recommend the right scope. Commercials are shared separately."
              />
              <TextAreaField label="Tell us about the project" rows={4} placeholder="A few lines is plenty." {...input("description")} />
            </div>
          )}

          {current.key === "details" && (
            <div className="space-y-6">
              <div className="overflow-hidden border border-line bg-paper">
                <div className="flex items-center justify-between bg-ink px-5 py-3.5 text-ivory md:px-7">
                  <span className="eyebrow !text-[0.6rem] text-bronze-soft">Your request</span>
                  <button type="button" onClick={() => setStep(0)} className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-white/70 underline underline-offset-4 hover:text-white">
                    Edit
                  </button>
                </div>
                <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 md:px-7">
                  <div>
                    <p className="font-display text-[1.9rem] leading-none">{values.company || values.name}</p>
                    <p className="mt-1.5 text-sm text-stone">{[values.company ? values.name : "", values.phone, values.email].filter(Boolean).join(" · ")}</p>
                  </div>
                  <dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1 text-sm">
                    {[
                      ["Format", collaborationTypeLabel(values.collaborationType)],
                      ["Location", values.location],
                      ["Timeline", values.timeline],
                      ["Budget", values.budget],
                    ]
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <div key={k} className="contents">
                          <dt className="text-stone">{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                  </dl>
                </div>
              </div>

              {/* Optional extras */}
              <div className="border border-line">
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  aria-expanded={moreOpen}
                  aria-controls="more-details"
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left md:px-7"
                >
                  <span>
                    <span className="block font-display text-[1.5rem] leading-none">Add more details</span>
                    <span className="mt-1 block text-xs text-stone">Optional — brand links, deliverables, goals, files{extrasFilled ? ` · ${extrasFilled} added` : ""}</span>
                  </span>
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full border border-ink/20 transition-transform duration-500", moreOpen && "rotate-45 bg-ink text-ivory")}>
                    <Plus size={16} />
                  </span>
                </button>
                <div id="more-details" hidden={!moreOpen} className="space-y-8 border-t border-line px-5 py-6 md:px-7">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField label="Designation" autoComplete="organization-title" {...input("designation")} />
                    <TextField label="WhatsApp" type="tel" inputMode="tel" hint="If different from mobile" {...input("whatsapp")} />
                    <TextField label="Brand" hint="If different from company" {...input("brand")} />
                    <TextField label="Website" inputMode="url" placeholder="yourbrand.com" {...input("website")} />
                    <TextField label="Instagram" placeholder="@handle" {...input("instagram")} />
                    <TextField label="Project name" {...input("projectName")} />
                    <TextField label="Shoot location" {...input("shootLocation")} />
                    <TextField label="Preferred shoot date" type="date" {...input("preferredDate")} />
                  </div>
                  <Tiles legend="Campaign scope" name="campaignScope" options={CAMPAIGN_SCOPES.map((s) => ({ value: s.value, label: s.label }))} value={values.campaignScope} onChange={(v) => set("campaignScope", v)} />
                  <ChipGroup legend="Deliverables" name="deliverables" options={DELIVERABLE_OPTIONS} value={values.deliverables} onChange={(v) => set("deliverables", v)} />
                  <ChipGroup legend="Goals" name="goals" options={GOAL_OPTIONS} value={values.goals} onChange={(v) => set("goals", v)} />

                  <div>
                    <p className="text-[0.8rem] font-semibold">
                      Files <span className="font-normal text-stone">(optional)</span>
                    </p>
                    <label
                      className="group mt-3 flex cursor-pointer items-center gap-4 border border-dashed border-ink/25 bg-paper px-5 py-5 transition-colors hover:border-ink hover:bg-mist"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        addFiles(e.dataTransfer.files);
                      }}
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-ivory transition-transform duration-500 group-hover:-translate-y-0.5">
                        <Upload size={18} />
                      </span>
                      <span>
                        <span className="block text-sm font-medium">Brand deck, brochure or photos</span>
                        <span className="block text-xs text-stone">PDF, JPG, PNG, WEBP, DOCX, PPTX · 15 MB each · max {UPLOAD_LIMITS.leadMaxFiles}</span>
                      </span>
                      <input type="file" name="attachments" multiple accept={ACCEPT} className="sr-only" onChange={(e) => addFiles(e.target.files)} />
                    </label>
                    {errors.files ? (
                      <p className="mt-2 text-xs font-medium text-danger" role="alert">
                        {errors.files}
                      </p>
                    ) : null}
                    {files.length ? (
                      <ul className="mt-3 divide-y divide-line border-y border-line">
                        {files.map((f, i) => (
                          <li key={`${f.name}-${i}`} className="flex items-center gap-3 py-2.5">
                            <FileIcon size={16} className="shrink-0 text-bronze" />
                            <span className="min-w-0 flex-1 truncate text-sm">{f.name}</span>
                            <span className="text-xs tabular-nums text-stone">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                            <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="inline-flex size-8 items-center justify-center" aria-label={`Remove ${f.name}`}>
                              <Close size={14} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink/80">
                  <input type="checkbox" name="consent" checked={values.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={errors.consent ? true : undefined} className="peer sr-only" />
                  <span
                    aria-hidden
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center border border-ink/30 bg-paper text-transparent transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ivory peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bronze"
                  >
                    <Check size={14} />
                  </span>
                  <span>
                    I agree to be contacted regarding my collaboration enquiry. See the{" "}
                    <a href="/privacy" target="_blank" className="underline underline-offset-4">
                      Privacy Policy
                    </a>
                    . <span className="text-bronze-ink">*</span>
                  </span>
                </label>
                {errors.consent ? (
                  <p className="mt-2 text-xs font-medium text-danger" role="alert">
                    {errors.consent}
                  </p>
                ) : null}
              </div>
              <BotFields />
            </div>
          )}

          {message ? (
            <div className="mt-6">
              <FormAlert>{message}</FormAlert>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line bg-paper px-5 py-5 sm:px-8 md:px-12">
          {step > 0 ? (
            <Button variant="link" onClick={back} disabled={pending}>
              ← Back
            </Button>
          ) : (
            <span className="text-xs text-stone">Takes about a minute</span>
          )}
          {step < STEPS.length - 1 ? (
            <Button type="submit" size="lg" arrow>
              Continue
            </Button>
          ) : (
            <Button type="submit" size="lg" disabled={pending} arrow={!pending}>
              {pending ? "Sending…" : "Send request"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

function BriefRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.07] pb-2.5">
      <dt className="text-white/40">{label}</dt>
      <dd className={cn("truncate text-right transition-colors duration-500", value ? "text-ivory" : "text-white/20")}>{value || "—"}</dd>
    </div>
  );
}

function Tiles({
  legend,
  name,
  options,
  value,
  onChange,
  required,
  error,
  hint,
  large,
}: {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  large?: boolean;
}) {
  return (
    <fieldset>
      <legend className="text-[0.8rem] font-semibold">
        {legend} {required ? <span className="text-bronze-ink">*</span> : <span className="font-normal text-stone">(optional)</span>}
      </legend>
      {hint ? <p className="mt-1 text-xs text-stone">{hint}</p> : null}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((o) => {
          const checked = value === o.value;
          return (
            <label key={o.value} className="cursor-pointer">
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                onClick={() => {
                  if (checked && !required) onChange("");
                }}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex h-full items-center justify-between gap-2 border px-3.5 transition-all duration-300 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bronze",
                  large ? "min-h-14 font-display text-[1.15rem] leading-tight" : "min-h-11 text-sm",
                  checked ? "border-ink bg-ink text-ivory" : "border-line bg-paper hover:border-ink/40",
                  error && !checked && "border-danger/40",
                )}
              >
                {o.label}
                {checked ? <Check size={14} className="shrink-0 text-bronze-soft" /> : null}
              </span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p className="mt-2 text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
