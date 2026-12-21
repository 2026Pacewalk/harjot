"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { track } from "@/lib/analytics";
import { BUDGET_RANGES, COLLABORATION_TYPES, INDUSTRY_OPTIONS } from "@/lib/constants";
import { formToObject, postForm } from "@/lib/submit";
import { commercialSchema, fieldErrors } from "@/lib/validation";
import { Button, type ButtonSize, type ButtonVariant } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { BotFields, ConsentField, FormAlert, SelectField, TextAreaField, TextField } from "./fields";

type PackageOption = { slug: string; title: string };

export function CommercialRequestForm({ packages = [], defaultPackage, onDone }: { packages?: PackageOption[]; defaultPackage?: string; onDone?: () => void }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [started, setStarted] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const raw = formToObject(e.currentTarget);
    const parsed = commercialSchema.safeParse(raw);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      setMessage("Please check the highlighted fields.");
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    setErrors({});
    setMessage(null);
    setPending(true);
    const result = await postForm<{ code: string }>("/api/leads/commercial", raw);
    setPending(false);
    if (!result.ok) {
      setErrors(result.errors ?? {});
      setMessage(result.message);
      return;
    }
    track("commercial_request", { label: String(raw.packageSlug || "general") });
    track("form_submit", { form: "commercial" });
    onDone?.();
    router.push(`/thank-you?id=${encodeURIComponent(result.code)}&type=commercial`);
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      onFocus={() => {
        if (!started) {
          setStarted(true);
          track("form_start", { form: "commercial" });
        }
      }}
      className="relative grid gap-5 sm:grid-cols-2"
      data-hide-sticky
    >
      <TextField label="Name" name="name" required autoComplete="name" error={errors.name} />
      <TextField label="Company" name="company" required autoComplete="organization" error={errors.company} />
      <TextField label="Designation" name="designation" autoComplete="organization-title" error={errors.designation} />
      <TextField label="Phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="+91" error={errors.phone} />
      <TextField label="WhatsApp" name="whatsapp" type="tel" inputMode="tel" hint="If different from phone" error={errors.whatsapp} />
      <TextField label="Email" name="email" type="email" inputMode="email" required autoComplete="email" error={errors.email} />
      <TextField label="Website" name="website" inputMode="url" placeholder="yourbrand.com" error={errors.website} />
      <TextField label="Instagram" name="instagram" placeholder="@handle" error={errors.instagram} />
      <SelectField label="Industry" name="industry" options={INDUSTRY_OPTIONS} error={errors.industry} />
      <TextField label="Project" name="projectName" error={errors.projectName} />
      <TextField label="Location" name="location" error={errors.location} />
      <SelectField label="Collaboration type" name="collaborationType" options={COLLABORATION_TYPES} error={errors.collaborationType} />
      <TextField label="Campaign date" name="campaignDate" type="month" error={errors.campaignDate} />
      <SelectField label="Approximate budget" name="budget" options={BUDGET_RANGES} error={errors.budget} />
      {packages.length ? (
        <SelectField
          label="Package of interest"
          name="packageSlug"
          options={packages.map((p) => ({ value: p.slug, label: p.title }))}
          defaultValue={defaultPackage ?? ""}
          className="sm:col-span-2"
        />
      ) : null}
      <TextAreaField label="Message" name="message" rows={4} className="sm:col-span-2" error={errors.message} />
      <div className="sm:col-span-2">
        <ConsentField error={errors.consent} />
      </div>
      <BotFields />
      {message ? (
        <div className="sm:col-span-2">
          <FormAlert>{message}</FormAlert>
        </div>
      ) : null}
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending} arrow={!pending}>
          {pending ? "Sending…" : "Request commercials"}
        </Button>
      </div>
    </form>
  );
}

export function CommercialRequestButton({
  packages,
  defaultPackage,
  label = "Request commercials",
  variant = "primary",
  size = "lg",
  className,
}: {
  packages?: PackageOption[];
  defaultPackage?: string;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} size={size} className={className} arrow onClick={() => setOpen(true)} trackEvent="collaboration_cta" trackLabel={`commercials:${defaultPackage ?? "general"}`}>
        {label}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Request commercials" description="Share a few details and our team will send commercials suited to your project." size="lg">
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <CommercialRequestForm packages={packages} defaultPackage={defaultPackage} onDone={() => setOpen(false)} />
        </div>
      </Dialog>
    </>
  );
}
