"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { asStringArray, cn } from "@/lib/utils";
import { ArrowUpRight, Plus } from "../ui/icons";

type Format = { key: string; title: string; summary: string; idealFor: string[] | unknown; deliverables: string[] | unknown };

/**
 * Desktop: vertical strips that expand on hover/focus to reveal each format.
 * Mobile: a single-open accordion with an image banner.
 */
export function FormatAccordion({ formats, posters = [] }: { formats: Format[]; posters?: { url: string }[] }) {
  const [active, setActive] = useState(0);
  const poster = (i: number) => (posters.length ? posters[(i + 3) % posters.length].url : null);

  return (
    <>
      {/* Desktop strips */}
      <div className="hidden h-[34rem] gap-2 lg:flex xl:h-[38rem]" role="list">
        {formats.map((f, i) => {
          const open = i === active;
          const img = poster(i);
          return (
            <div
              key={f.key}
              role="listitem"
              onMouseEnter={() => setActive(i)}
              className={cn("group relative min-w-0 overflow-hidden bg-ink text-ivory transition-[flex-grow] duration-[900ms] ease-[var(--ease-editorial)]", open ? "grow-[7]" : "grow")}
              style={{ flexBasis: 0 }}
            >
              {img ? (
                <Image src={img} alt="" fill sizes="50vw" quality={70} className={cn("object-cover transition-all duration-[1200ms]", open ? "scale-100 opacity-70" : "scale-110 opacity-30 grayscale")} />
              ) : null}
              <div className={cn("absolute inset-0 transition-colors duration-700", open ? "bg-gradient-to-t from-black/95 via-black/50 to-black/10" : "bg-black/55")} aria-hidden />

              {/* Collapsed label */}
              <button
                type="button"
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                aria-expanded={open}
                className={cn("absolute inset-0 flex flex-col items-center justify-between py-6 transition-opacity duration-500", open ? "pointer-events-none opacity-0" : "opacity-100")}
              >
                <span className="font-display text-xl italic text-bronze-soft">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[1.7rem] leading-none [writing-mode:vertical-rl] rotate-180 whitespace-nowrap">{f.title}</span>
                <Plus size={16} className="text-white/60" />
              </button>

              {/* Expanded content */}
              <div className={cn("absolute inset-0 flex flex-col justify-between p-8 transition-all duration-700 xl:p-10", open ? "translate-y-0 opacity-100 delay-200" : "pointer-events-none translate-y-6 opacity-0")}>
                <div className="flex items-start justify-between gap-6">
                  <span className="font-display text-[5rem] leading-none text-transparent [-webkit-text-stroke:1px_rgba(201,176,138,0.7)]">{String(i + 1).padStart(2, "0")}</span>
                  {asStringArray(f.idealFor).length ? (
                    <p className="max-w-[16rem] text-right text-xs leading-relaxed text-white/60">
                      <span className="eyebrow mb-1 block !text-[0.56rem] text-bronze-soft">Perfect for</span>
                      {asStringArray(f.idealFor).join(" · ")}
                    </p>
                  ) : null}
                </div>
                <div className="max-w-xl">
                  <h3 className="font-display text-[3.2rem] leading-[0.95] xl:text-[4rem]">{f.title}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-white/75">{f.summary}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {asStringArray(f.deliverables).map((d) => (
                      <li key={d} className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs text-white/80 backdrop-blur">
                        {d}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/collaborate?type=${f.key}`}
                    tabIndex={open ? 0 : -1}
                    className="mt-7 inline-flex min-h-12 items-center gap-3 bg-ivory px-5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-bronze-soft"
                  >
                    Start this format <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile accordion */}
      <ul className="space-y-2 lg:hidden">
        {formats.map((f, i) => {
          const open = i === active;
          const img = poster(i);
          return (
            <li key={f.key} className="overflow-hidden border border-line bg-paper">
              <button type="button" onClick={() => setActive(open ? -1 : i)} aria-expanded={open} className="flex w-full items-center gap-4 p-3 text-left">
                <span className="relative size-14 shrink-0 overflow-hidden bg-ink">
                  {img ? <Image src={img} alt="" fill sizes="56px" quality={50} className="object-cover" /> : null}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/40 font-display text-lg italic text-ivory">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <span className="min-w-0 flex-1 font-display text-[1.6rem] leading-none">{f.title}</span>
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full border border-ink/15 transition-all duration-500", open && "rotate-45 border-ink bg-ink text-ivory")}>
                  <Plus size={15} />
                </span>
              </button>
              <div className={cn("grid transition-[grid-template-rows] duration-500 ease-[var(--ease-editorial)]", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <div className="overflow-hidden">
                  <div className="px-4 pb-5">
                    <p className="leading-relaxed text-ink/75">{f.summary}</p>
                    {asStringArray(f.idealFor).length ? <p className="mt-3 text-sm text-stone">Perfect for: {asStringArray(f.idealFor).join(" · ")}</p> : null}
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {asStringArray(f.deliverables).map((d) => (
                        <li key={d} className="rounded-full bg-mist px-3 py-1 text-xs text-ink/70">
                          {d}
                        </li>
                      ))}
                    </ul>
                    <Link href={`/collaborate?type=${f.key}`} className="mt-4 inline-flex min-h-11 items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] underline underline-offset-[6px]">
                      Start this format <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
