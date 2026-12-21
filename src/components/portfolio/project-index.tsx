"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "../ui/icons";
import { SampleBadge } from "../ui/typography";

export type IndexProject = {
  slug: string;
  title: string;
  image: string | null;
  location: string | null;
  client: string | null;
  categories: string[];
  excerpt: string | null;
  harjot: boolean;
  sample: boolean;
};

/**
 * Desktop: an editorial index — hover a title and a large sticky frame crossfades to that project.
 * Mobile: a swipeable carousel of image cards.
 */
export function ProjectIndex({ projects }: { projects: IndexProject[] }) {
  const [active, setActive] = useState(0);
  const current = projects[active] ?? projects[0];
  if (!current) return null;

  return (
    <>
      {/* ── Mobile / tablet carousel ─────────────────────────── */}
      <ul className="no-scrollbar -mx-[clamp(1.25rem,4vw,3rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[clamp(1.25rem,4vw,3rem)] px-[clamp(1.25rem,4vw,3rem)] pb-2 lg:hidden">
        {projects.map((p, i) => (
          <li key={p.slug} className="w-[80vw] shrink-0 snap-start sm:w-[46vw]">
            <Link href={`/projects/${p.slug}`} className="group block">
              <span className="relative block aspect-[4/5] overflow-hidden bg-ink">
                {p.image ? (
                  <Image src={p.image} alt={p.title} fill sizes="(min-width: 640px) 46vw, 80vw" quality={75} className="object-cover transition-transform duration-[1400ms] group-hover:scale-105" />
                ) : (
                  <span className="media-placeholder is-dark absolute inset-0" />
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" aria-hidden />
                <span className="absolute left-4 top-3 font-display text-[4.5rem] leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.6)]" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                {p.sample ? <SampleBadge dark className="absolute right-3 top-3" /> : null}
                <span className="absolute inset-x-4 bottom-4 text-ivory">
                  <span className="eyebrow block !text-[0.58rem] text-bronze-soft">{p.categories.slice(0, 2).join(" / ") || "Project"}</span>
                  <span className="mt-2 block font-display text-[1.9rem] leading-[1.02]">{p.title}</span>
                  {p.location ? <span className="mt-1.5 block text-xs text-white/65">{p.location}</span> : null}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* ── Desktop index ────────────────────────────────────── */}
      <div className="hidden gap-14 lg:grid lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Link href={`/projects/${current.slug}`} className="group sticky top-28 block" aria-label={`View project: ${current.title}`}>
            <span className="relative block aspect-[4/5] overflow-hidden bg-ink shadow-[0_50px_100px_-50px_rgba(17,17,17,0.6)]">
              {projects.map((p, i) =>
                p.image ? (
                  <Image
                    key={p.slug}
                    src={p.image}
                    alt=""
                    fill
                    sizes="40vw"
                    quality={80}
                    className={cn("object-cover transition-all duration-[1100ms] ease-[var(--ease-editorial)]", i === active ? "scale-100 opacity-100" : "scale-110 opacity-0")}
                  />
                ) : null,
              )}
              {!current.image ? <span className="media-placeholder is-dark absolute inset-0" /> : null}
              <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" aria-hidden />
              <span key={`n-${active}`} className="absolute -right-3 -top-8 animate-[rise_.8s_var(--ease-editorial)_both] font-display text-[11rem] leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.5)]" aria-hidden>
                {String(active + 1).padStart(2, "0")}
              </span>
              <span key={`m-${active}`} className="absolute inset-x-6 bottom-6 animate-[rise_.7s_var(--ease-editorial)_both] text-ivory">
                {current.excerpt ? <span className="line-clamp-3 block text-sm leading-relaxed text-white/80">{current.excerpt}</span> : null}
                <span className="mt-4 inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em]">
                  View case study <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </span>
              {current.sample ? <SampleBadge dark className="absolute left-4 top-4" /> : null}
            </span>
          </Link>
        </div>

        <ol className="border-t border-line lg:col-span-7">
          {projects.map((p, i) => {
            const isActive = i === active;
            return (
              <li key={p.slug} className="border-b border-line">
                <Link
                  href={`/projects/${p.slug}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group relative grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 py-7 outline-none"
                >
                  <span className={cn("absolute inset-y-0 -left-4 w-0.5 bg-bronze transition-opacity duration-500", isActive ? "opacity-100" : "opacity-0")} aria-hidden />
                  <span className={cn("font-display text-2xl italic tabular-nums transition-colors duration-500", isActive ? "text-bronze" : "text-ink/25")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span className={cn("block font-display text-[2.6rem] leading-[1.02] tracking-[-0.015em] transition-all duration-500 ease-[var(--ease-editorial)] xl:text-[3.2rem]", isActive ? "translate-x-3 text-ink" : "text-ink/45")}>
                      {p.title}
                    </span>
                    <span className={cn("mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm transition-all duration-500", isActive ? "translate-x-3 text-stone" : "text-stone/60")}>
                      {p.location ? <span>{p.location}</span> : null}
                      {p.categories.length ? (
                        <>
                          <span className="size-1 rounded-full bg-bronze/60" aria-hidden />
                          <span>{p.categories.slice(0, 2).join(" / ")}</span>
                        </>
                      ) : null}
                      {p.harjot ? (
                        <>
                          <span className="size-1 rounded-full bg-bronze/60" aria-hidden />
                          <span className="text-bronze-ink">Harjot on camera</span>
                        </>
                      ) : null}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex size-12 items-center justify-center rounded-full border transition-all duration-500",
                      isActive ? "rotate-0 border-ink bg-ink text-ivory" : "-rotate-45 border-ink/15 text-ink/40",
                    )}
                    aria-hidden
                  >
                    <ArrowUpRight size={18} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}
