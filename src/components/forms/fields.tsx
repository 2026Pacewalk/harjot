"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Check } from "../ui/icons";

const control =
  "w-full border bg-paper px-4 text-base text-ink placeholder:text-stone/60 outline-none transition-colors focus:border-ink focus-visible:outline-none aria-[invalid=true]:border-danger";

type FieldShellProps = {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
};

export function FieldShell({ id, label, required, hint, error, children, className }: FieldShellProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-[0.8rem] font-semibold text-ink">
        {label}
        {required ? <span className="ml-0.5 text-bronze-ink" aria-hidden> *</span> : <span className="ml-1.5 font-normal text-stone">(optional)</span>}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-xs text-stone">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type Common = { label: string; name: string; error?: string; hint?: string; className?: string };

export function TextField({ label, name, error, hint, className, required, id, ...props }: Common & ComponentProps<"input">) {
  const fieldId = id ?? `f-${name}`;
  return (
    <FieldShell id={fieldId} label={label} required={required} hint={hint} error={error} className={className}>
      <input
        id={fieldId}
        name={name}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        className={cn(control, "h-12 border-line")}
        {...props}
      />
    </FieldShell>
  );
}

export function TextAreaField({ label, name, error, hint, className, required, id, rows = 5, ...props }: Common & ComponentProps<"textarea">) {
  const fieldId = id ?? `f-${name}`;
  return (
    <FieldShell id={fieldId} label={label} required={required} hint={hint} error={error} className={className}>
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        className={cn(control, "resize-y border-line py-3 leading-relaxed")}
        {...props}
      />
    </FieldShell>
  );
}

type SelectOption = string | { value: string; label: string };

export function SelectField({
  label,
  name,
  error,
  hint,
  className,
  required,
  id,
  options,
  placeholder = "Select…",
  ...props
}: Common & ComponentProps<"select"> & { options: readonly SelectOption[]; placeholder?: string }) {
  const fieldId = id ?? `f-${name}`;
  return (
    <FieldShell id={fieldId} label={label} required={required} hint={hint} error={error} className={className}>
      <div className="relative">
        <select
          id={fieldId}
          name={name}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className={cn(control, "h-12 appearance-none border-line pr-10")}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => {
            const value = typeof o === "string" ? o : o.value;
            const text = typeof o === "string" ? o : o.label;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <svg className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-stone" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </FieldShell>
  );
}

export function ConsentField({ name = "consent", error, defaultChecked, label }: { name?: string; error?: string; defaultChecked?: boolean; label?: ReactNode }) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink/80">
        <input
          type="checkbox"
          name={name}
          value="true"
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className="peer sr-only"
        />
        <span
          className="mt-0.5 flex size-5 shrink-0 items-center justify-center border border-ink/30 bg-paper text-transparent transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ivory peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bronze"
          aria-hidden
        >
          <Check size={14} />
        </span>
        <span>
          {label ?? (
            <>
              I agree to be contacted regarding my collaboration enquiry. See the{" "}
              <a href="/privacy" target="_blank" className="underline underline-offset-4">
                Privacy Policy
              </a>
              .
            </>
          )}
        </span>
      </label>
      {error ? (
        <p id={`${name}-error`} className="mt-2 text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Checkbox chips for multi-select questions. */
export function ChipGroup({
  legend,
  name,
  options,
  value,
  onChange,
  error,
  hint,
}: {
  legend: string;
  name: string;
  options: readonly string[];
  value: string[];
  onChange: (next: string[]) => void;
  error?: string;
  hint?: string;
}) {
  return (
    <fieldset>
      <legend className="text-[0.8rem] font-semibold text-ink">
        {legend} <span className="ml-1 font-normal text-stone">(optional)</span>
      </legend>
      {hint ? <p className="mt-1 text-xs text-stone">{hint}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((opt) => {
          const checked = value.includes(opt);
          return (
            <label key={opt} className="cursor-pointer">
              <input
                type="checkbox"
                name={name}
                value={opt}
                checked={checked}
                onChange={() => onChange(checked ? value.filter((v) => v !== opt) : [...value, opt])}
                className="peer sr-only"
              />
              <span className="inline-flex min-h-11 items-center gap-2 border border-line bg-paper px-4 text-sm transition-colors hover:border-ink/40 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ivory peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bronze">
                {checked ? <Check size={14} /> : null}
                {opt}
              </span>
            </label>
          );
        })}
      </div>
      {error ? <p className="mt-2 text-xs font-medium text-danger">{error}</p> : null}
    </fieldset>
  );
}

/**
 * Honeypot + render timestamp + optional Cloudflare Turnstile.
 * Turnstile injects a hidden "cf-turnstile-response" input into the surrounding form.
 */
export function BotFields() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const startedAt = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Timestamp is written directly to the DOM input so server and client markup match.
    if (startedAt.current) startedAt.current.value = String(Date.now());
    if (!siteKey) return;
    const id = "cf-turnstile-script";
    if (!document.getElementById(id)) {
      const s = document.createElement("script");
      s.id = id;
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      s.async = true;
      s.defer = true;
      document.head.appendChild(s);
    }
  }, [siteKey]);

  return (
    <>
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company website
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <input ref={startedAt} type="hidden" name="startedAt" defaultValue="" />
      {siteKey ? <div className="cf-turnstile" data-sitekey={siteKey} data-theme="light" /> : null}
    </>
  );
}

export function FormAlert({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "border-l-2 px-4 py-3 text-sm",
        tone === "error" && "border-danger bg-danger/5 text-danger",
        tone === "success" && "border-success bg-success/5 text-success",
        tone === "info" && "border-bronze bg-mist text-ink/80",
      )}
    >
      {children}
    </div>
  );
}
