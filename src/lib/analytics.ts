"use client";

// One entry point for GA4 (gtag), GTM (dataLayer) and Meta Pixel (fbq).
// Every call is a no-op when the corresponding script is not configured.

export type TrackEvent =
  | "page_view"
  | "portfolio_view"
  | "video_play"
  | "project_view"
  | "collaboration_cta"
  | "whatsapp_click"
  | "commercial_request"
  | "media_kit_request"
  | "media_kit_download"
  | "form_start"
  | "form_step"
  | "form_submit"
  | "instagram_click"
  | "pacewalk_click";

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const META_STANDARD: Partial<Record<TrackEvent, string>> = {
  form_submit: "Lead",
  commercial_request: "Lead",
  media_kit_download: "Lead",
  whatsapp_click: "Contact",
};

/** Events persisted server-side so the CRM dashboard can attribute anonymous conversions. */
const SERVER_EVENTS: TrackEvent[] = ["whatsapp_click", "media_kit_download", "instagram_click", "pacewalk_click"];

export function track(event: TrackEvent, params: Params = {}) {
  if (typeof window === "undefined") return;
  try {
    window.dataLayer?.push({ event, ...params });
    window.gtag?.("event", event, params);
    const meta = META_STANDARD[event];
    if (meta) window.fbq?.("track", meta, params);
    else window.fbq?.("trackCustom", event, params);

    if (SERVER_EVENTS.includes(event)) {
      const body = JSON.stringify({ type: event, path: location.pathname, label: params.label });
      navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }));
    }
  } catch {
    // Analytics must never break the page.
  }
}
