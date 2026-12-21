"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { Poster } from "@/lib/visuals";
import { cn } from "@/lib/utils";

const PHASES: { name: string; line: string; match: RegExp }[] = [
  { name: "Think", line: "Strategy before the camera rolls.", match: /strategy|planning|concept|research/i },
  { name: "Write", line: "Words built for the screen.", match: /script|copy|story/i },
  { name: "Make", line: "Crew, direction and craft on set.", match: /production|direction|photo|video|drone|shoot/i },
  { name: "Finish", line: "Where footage becomes film.", match: /edit|motion|colou?r|sound|graphic/i },
  { name: "Amplify", line: "Put in front of the right audience.", match: /social|influencer|advert|analytic|campaign management|publish|media/i },
];

type Item = { label: string; index: number; phase: number };

/**
 * Hover (or keyboard-focus) a capability to preview it in the sticky frame.
 * Cycles automatically until the visitor interacts; static for reduced motion.
 */
export function CapabilityShowcase({ capabilities, posters }: { capabilities: string[]; posters: Poster[] }) {
  const groups = useMemo(() => {
    const assigned: Item[] = capabilities.map((label, index) => {
      const phase = PHASES.findIndex((p) => p.match.test(label));
      return { label, index, phase: phase === -1 ? PHASES.length - 1 : phase };
    });
    return PHASES.map((p, i) => ({ ...p, i, items: assigned.filter((a) => a.phase === i) })).filter((g) => g.items.length);
  }, [capabilities]);

  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (touched || capabilities.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % capabilities.length), 2600);
    return () => window.clearInterval(t);
  }, [touched, capabilities.length]);

  if (!capabilities.length) return null;

  const current = capabilities[active];
  const currentPhase = PHASES[PHASES.findIndex((p) => p.match.test(current))] ?? PHASES[PHASES.length - 1];
  const select = (i: number) => {
    setTouched(true);
    setActive(i);
  };

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      {/* Pipeline list */}
      <div className="lg:col-span-7" onMouseLeave={() => setTouched(false)}>
        {groups.map((g) => (
          <div key={g.name} className="border-t border-white/12 py-7 first:border-t-0 first:pt-0 md:py-9">
            <div className="mb-4 flex items-baseline gap-4">
              <span className="eyebrow tabular-nums text-bronze-soft">Phase {String(g.i + 1).padStart(2, "0")}</span>
              <span className="font-display text-xl italic text-white/45">{g.name} — {g.line}</span>
            </div>
            <ul>
              {g.items.map((item) => {
                const isActive = item.index === active;
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      onMouseEnter={() => select(item.index)}
                      onFocus={() => select(item.index)}
                      onClick={() => select(item.index)}
                      aria-pressed={isActive}
                      className="group flex w-full items-center gap-4 py-1.5 text-left md:gap-6"
                    >
                      <span className={cn("w-8 shrink-0 text-right text-[0.7rem] tabular-nums transition-colors duration-500", isActive ? "text-bronze-soft" : "text-white/25")}>
                        {String(item.index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "relative font-display text-[2rem] leading-[1.08] tracking-[-0.01em] transition-all duration-500 ease-[var(--ease-editorial)] sm:text-[2.6rem] md:text-[3.2rem]",
                          isActive ? "translate-x-2 italic text-ivory md:translate-x-4" : "text-white/35 group-hover:text-white/70",
                        )}
                      >
                        {item.label}
                        <span className={cn("absolute -bottom-0.5 left-0 h-px bg-bronze-soft transition-all duration-700 ease-[var(--ease-editorial)]", isActive ? "w-full" : "w-0")} aria-hidden />
                      </span>
                      {posters.length ? (
                        <span className="relative ml-auto size-12 shrink-0 overflow-hidden rounded-full lg:hidden">
                          <Image src={posters[item.index % posters.length].url} alt="" fill sizes="48px" className={cn("object-cover transition-opacity", isActive ? "opacity-100" : "opacity-40")} />
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Sticky preview frame */}
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] overflow-hidden bg-graphite">
            {posters.map((p, i) => (
              <Image
                key={p.url}
                src={p.url}
                alt=""
                fill
                sizes="40vw"
                quality={75}
                className={cn(
                  "object-cover transition-all duration-[1200ms] ease-[var(--ease-editorial)]",
                  i === active % posters.length ? "scale-100 opacity-100" : "scale-110 opacity-0",
                )}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/40" aria-hidden />

            <span
              key={`n-${active}`}
              className="absolute -right-4 -top-10 animate-[rise_.9s_var(--ease-editorial)_both] font-display text-[13rem] leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.45)]"
              aria-hidden
            >
              {String(active + 1).padStart(2, "0")}
            </span>

            <div key={`t-${active}`} className="absolute inset-x-7 bottom-7 animate-[rise_.8s_var(--ease-editorial)_both]" aria-live="polite">
              <p className="eyebrow text-bronze-soft">
                {currentPhase.name} · {String(active + 1).padStart(2, "0")} / {String(capabilities.length).padStart(2, "0")}
              </p>
              <p className="mt-3 font-display text-[3rem] leading-[0.95] text-ivory">{current}</p>
              <p className="mt-3 text-sm text-white/60">{currentPhase.line}</p>
            </div>
          </div>

          {/* Progress rail */}
          <div className="mt-5 flex gap-1.5" aria-hidden>
            {capabilities.map((c, i) => (
              <span key={c} className={cn("h-0.5 flex-1 transition-colors duration-500", i === active ? "bg-bronze-soft" : i < active ? "bg-white/35" : "bg-white/10")} />
            ))}
          </div>
          <p className="mt-4 text-xs text-white/40">One accountable team, from the first idea to the final report.</p>
        </div>
      </div>
    </div>
  );
}
