"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { ATTRIBUTION_COOKIE, ATTRIBUTION_MAX_AGE_DAYS, type Attribution } from "@/lib/attribution";

/**
 * - Captures campaign attribution (UTM, referrer, landing page) into a first-party cookie.
 *   A visit carrying UTM parameters overwrites earlier attribution (latest campaign wins);
 *   otherwise the first touch is kept.
 * - Sends page views to Meta Pixel / dataLayer on client-side navigation.
 * - Runs scroll-reveal for elements marked [data-reveal].
 */
export function ClientBoot() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const utm: Attribution = {
        utmSource: params.get("utm_source") ?? undefined,
        utmMedium: params.get("utm_medium") ?? undefined,
        utmCampaign: params.get("utm_campaign") ?? undefined,
        utmContent: params.get("utm_content") ?? undefined,
        utmTerm: params.get("utm_term") ?? undefined,
      };
      const hasUtm = Object.values(utm).some(Boolean);
      const existing = document.cookie.split("; ").find((c) => c.startsWith(`${ATTRIBUTION_COOKIE}=`));
      if (hasUtm || !existing) {
        const referrer = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : undefined;
        const value: Attribution = {
          ...utm,
          referrer,
          landingPage: `${window.location.pathname}${window.location.search}`.slice(0, 300),
        };
        document.cookie = `${ATTRIBUTION_COOKIE}=${encodeURIComponent(JSON.stringify(value))}; Max-Age=${ATTRIBUTION_MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
      }
    } catch {
      // ignore
    }
    // Run once per full page load.
  }, []);

  useEffect(() => {
    window.dataLayer?.push({ event: "page_view", page_path: pathname });
    window.fbq?.("track", "PageView");
  }, [pathname, searchParams]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observe = () => {
      const nodes = document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)");
      if (reduced || !("IntersectionObserver" in window)) {
        nodes.forEach((n) => n.classList.add("is-visible"));
        return undefined;
      }
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
      nodes.forEach((n) => io.observe(n));
      return io;
    };
    let io = observe();
    // Content streamed or rendered after navigation.
    const mo = new MutationObserver(() => {
      io?.disconnect();
      io = observe();
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io?.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
