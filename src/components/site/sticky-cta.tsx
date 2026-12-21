"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { WhatsApp } from "../ui/icons";

const HIDDEN_ON = ["/collaborate", "/thank-you"];

/**
 * Mobile: bottom bar with Request Collaboration + WhatsApp, shown after the hero
 * and hidden while any form marked [data-hide-sticky] is on screen.
 * Desktop: a discreet floating WhatsApp button.
 */
export function StickyCta({ whatsappHref }: { whatsappHref: string | null }) {
  const pathname = usePathname();
  const [pastHero, setPastHero] = useState(false);
  const [formInView, setFormInView] = useState(false);
  const [observedPath, setObservedPath] = useState(pathname);
  if (observedPath !== pathname) {
    setObservedPath(pathname);
    setFormInView(false);
  }

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const targets = document.querySelectorAll("[data-hide-sticky]");
    if (!targets.length) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setFormInView(visible.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [pathname]);

  if (HIDDEN_ON.some((p) => pathname.startsWith(p)) || pathname.startsWith("/admin")) return null;
  const show = pastHero && !formInView;

  return (
    <>
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/95 px-4 pt-3 backdrop-blur-md transition-transform duration-500 ease-[var(--ease-editorial)] md:hidden",
          "pb-[max(0.75rem,env(safe-area-inset-bottom))]",
          show ? "translate-y-0" : "translate-y-full",
        )}
        aria-hidden={!show}
        inert={!show}
      >
        <div className="flex gap-2">
          <Link
            href="/collaborate"
            onClick={() => track("collaboration_cta", { label: "sticky-mobile" })}
            className="inline-flex min-h-12 flex-1 items-center justify-center bg-ink px-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ivory"
          >
            Request Collaboration
          </Link>
          {whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { label: "sticky-mobile" })}
              className="inline-flex min-h-12 items-center justify-center gap-2 border border-ink/20 px-4 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ink"
              aria-label="Discuss collaboration on WhatsApp"
            >
              <WhatsApp size={18} />
              <span className="max-[360px]:hidden">Discuss</span>
            </a>
          ) : null}
        </div>
      </div>

      {whatsappHref ? (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("whatsapp_click", { label: "floating-desktop" })}
          className={cn(
            "group fixed bottom-6 right-6 z-40 hidden items-center gap-3 rounded-full bg-ink py-3 pl-3 pr-3 text-ivory shadow-[0_18px_40px_-18px_rgba(0,0,0,.55)] transition-all duration-500 hover:pr-5 md:flex",
            pastHero ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
          )}
          aria-label="Discuss collaboration on WhatsApp"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-white/10">
            <WhatsApp size={20} />
          </span>
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-[0.7rem] font-semibold uppercase tracking-[0.16em] transition-all duration-500 group-hover:max-w-48">
            Discuss collaboration
          </span>
        </a>
      ) : null}
    </>
  );
}
