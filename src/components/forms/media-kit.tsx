"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";
import { formToObject, postForm } from "@/lib/submit";
import { fieldErrors, mediaKitSchema } from "@/lib/validation";
import { Button, ButtonLink, buttonClasses, type ButtonSize, type ButtonVariant } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { Download } from "../ui/icons";
import { BotFields, ConsentField, FormAlert, TextField } from "./fields";

type Props = {
  gateEnabled: boolean;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

export function MediaKitButton({ gateEnabled, label = "Download media kit", variant = "outline", size = "lg", className }: Props) {
  const [open, setOpen] = useState(false);

  if (!gateEnabled) {
    return (
      <ButtonLink href="/api/media-kit/download" external variant={variant} size={size} className={className} trackEvent="media_kit_download" trackLabel="direct">
        {label}
      </ButtonLink>
    );
  }

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => setOpen(true)} trackEvent="media_kit_request" trackLabel="open">
        {label}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Media kit" description="Tell us who you are and the media kit is yours.">
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <MediaKitForm />
        </div>
      </Dialog>
    </>
  );
}

export function MediaKitForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ downloadUrl: string | null; code: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const raw = formToObject(e.currentTarget);
    const parsed = mediaKitSchema.safeParse(raw);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setMessage("Please check the highlighted fields.");
      return;
    }
    setErrors({});
    setMessage(null);
    setPending(true);
    const res = await postForm<{ code: string; downloadUrl: string | null }>("/api/leads/media-kit", raw);
    setPending(false);
    if (!res.ok) {
      setErrors(res.errors ?? {});
      setMessage(res.message);
      return;
    }
    track("form_submit", { form: "media_kit" });
    setResult({ downloadUrl: res.downloadUrl, code: res.code });
    if (res.downloadUrl) {
      track("media_kit_download", { label: "gated" });
      window.location.assign(res.downloadUrl);
    }
  }

  if (result) {
    return (
      <div className="space-y-5" role="status">
        <p className="font-display text-3xl">Thank you.</p>
        {result.downloadUrl ? (
          <>
            <p className="text-stone">Your download should begin automatically. If it doesn&apos;t, use the button below. The link is valid for 24 hours.</p>
            <a href={result.downloadUrl} className={buttonClasses("primary", "lg")}>
              <Download size={18} /> <span>Download media kit</span>
            </a>
          </>
        ) : (
          <p className="text-stone">The latest media kit is being finalised. Our collaboration team will share it with you directly.</p>
        )}
        <p className="text-xs text-stone">Reference: {result.code}</p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="relative grid gap-5 sm:grid-cols-2" data-hide-sticky>
      <TextField label="Name" name="name" required autoComplete="name" error={errors.name} />
      <TextField label="Company" name="company" required autoComplete="organization" error={errors.company} />
      <TextField label="Designation" name="designation" autoComplete="organization-title" error={errors.designation} />
      <TextField label="Phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="+91" error={errors.phone} />
      <TextField label="Email" name="email" type="email" inputMode="email" required autoComplete="email" error={errors.email} className="sm:col-span-2" />
      <TextField label="Brand" name="brand" error={errors.brand} />
      <TextField label="Website" name="website" inputMode="url" error={errors.website} />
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
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending ? "Preparing…" : "Get the media kit"}
        </Button>
      </div>
    </form>
  );
}
