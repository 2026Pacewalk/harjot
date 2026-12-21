// Campaign attribution shared by the browser capture script and server lead handlers.

export const ATTRIBUTION_COOKIE = "p13_attr";
export const ATTRIBUTION_MAX_AGE_DAYS = 90;

export type Attribution = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  referrer?: string;
  landingPage?: string;
};

const KEYS: (keyof Attribution)[] = [
  "utmSource",
  "utmMedium",
  "utmCampaign",
  "utmContent",
  "utmTerm",
  "referrer",
  "landingPage",
];

export function sanitizeAttribution(input: unknown): Attribution {
  if (!input || typeof input !== "object") return {};
  const out: Attribution = {};
  for (const key of KEYS) {
    const v = (input as Record<string, unknown>)[key];
    if (typeof v === "string" && v.trim()) out[key] = v.trim().slice(0, 300);
  }
  return out;
}

export function parseAttributionCookie(value?: string | null): Attribution {
  if (!value) return {};
  try {
    return sanitizeAttribution(JSON.parse(decodeURIComponent(value)));
  } catch {
    return {};
  }
}

/** Cookie wins for UTMs (set on landing); body supplies anything missing. */
export function mergeAttribution(cookie: Attribution, body: Attribution): Attribution {
  return { ...body, ...Object.fromEntries(Object.entries(cookie).filter(([, v]) => v)) };
}
