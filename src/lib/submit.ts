"use client";

export type SubmitResult<T = Record<string, unknown>> =
  | ({ ok: true } & T)
  | { ok: false; message: string; errors?: Record<string, string> };

/** POST helper with friendly errors for network failures and server errors. */
export async function postForm<T = Record<string, unknown>>(url: string, body: FormData | Record<string, unknown>): Promise<SubmitResult<T>> {
  try {
    const isForm = body instanceof FormData;
    const res = await fetch(url, {
      method: "POST",
      body: isForm ? body : JSON.stringify(body),
      headers: isForm ? undefined : { "Content-Type": "application/json" },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      if (res.status === 413) return { ok: false, message: "The files are too large. Please upload smaller files or share a link instead." };
      if (res.status === 429) return { ok: false, message: data?.message ?? "Too many attempts. Please wait a few minutes and try again." };
      return { ok: false, message: data?.message ?? "Something went wrong. Please try again.", errors: data?.errors };
    }
    return data as SubmitResult<T>;
  } catch {
    return { ok: false, message: "We couldn't reach the server. Check your connection — your details are still here — and try again." };
  }
}

export function formToObject(form: HTMLFormElement) {
  const fd = new FormData(form);
  const out: Record<string, unknown> = {};
  for (const [key, value] of fd.entries()) {
    if (typeof value !== "string") continue;
    if (key === "consent") out[key] = value === "true";
    else if (key in out) out[key] = ([] as unknown[]).concat(out[key], value);
    else out[key] = value;
  }
  if (!("consent" in out) && form.querySelector('[name="consent"]')) out.consent = false;
  const turnstile = fd.get("cf-turnstile-response");
  if (typeof turnstile === "string") out.turnstileToken = turnstile;
  return out;
}
