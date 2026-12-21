"use client";

import Image from "next/image";
import { useState } from "react";
import type { Poster } from "@/lib/visuals";
import { cn, formatINR } from "@/lib/utils";
import { CommercialRequestButton } from "../forms/commercial-request";
import { Check } from "../ui/icons";

export type ExplorerPackage = {
  slug: string;
  title: string;
  tagline: string | null;
  description: string | null;
  idealFor: string | null;
  deliverables: string[];
  specs: [string, string][];
  usage: string[];
  addOns: string[];
  price: { label: string; amount: number; note: string | null } | null;
  ctaLabel: string;
  highlighted: boolean;
};

/** Select a package on the left; a detailed, image-led panel opens on the right. */
export function PackageExplorer({ packages, posters }: { packages: ExplorerPackage[]; posters: Poster[] }) {
  const initial = Math.max(0, packages.findIndex((p) => p.highlighted));
  const [active, setActive] = useState(initial);
  const options = packages.map((p) => ({ slug: p.slug, title: p.title }));
  const pkg = packages[active];
  if (!pkg) return null;
  const poster = posters.length ? posters[active % posters.length] : null;

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
      {/* Selector */}
      <div className="lg:col-span-4">
        <div role="tablist" aria-label="Collaboration packages" className="no-scrollbar -mx-[clamp(1.25rem,4vw,3rem)] flex gap-2 overflow-x-auto px-[clamp(1.25rem,4vw,3rem)] lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-line lg:px-0 lg:sticky lg:top-28">
          {packages.map((p, i) => {
            const isActive = i === active;
            return (
              <button
                key={p.slug}
                type="button"
                role="tab"
                id={`pkg-tab-${p.slug}`}
                aria-selected={isActive}
                aria-controls="pkg-panel"
                onClick={() => setActive(i)}
                className={cn(
                  "group relative shrink-0 text-left transition-colors duration-500",
                  "min-w-[15rem] border px-5 py-4 lg:min-w-0 lg:border-0 lg:border-b lg:border-line lg:px-6 lg:py-6",
                  isActive ? "border-ink bg-ink text-ivory lg:bg-ink" : "border-line bg-paper hover:bg-mist lg:bg-transparent",
                )}
              >
                <span className={cn("absolute inset-y-0 left-0 hidden w-0.5 bg-bronze transition-opacity lg:block", isActive ? "opacity-100" : "opacity-0")} aria-hidden />
                <span className="flex items-center justify-between gap-3">
                  <span className={cn("eyebrow tabular-nums !text-[0.62rem]", isActive ? "text-bronze-soft" : "text-bronze-ink")}>{String(i + 1).padStart(2, "0")}</span>
                  {p.highlighted ? <span className={cn("eyebrow !text-[0.55rem]", isActive ? "text-white/60" : "text-stone")}>Most requested</span> : null}
                </span>
                <span className="mt-2 block font-display text-[1.7rem] leading-none lg:text-[2rem]">{p.title}</span>
                {p.tagline ? <span className={cn("mt-2 line-clamp-2 block text-[0.82rem]", isActive ? "text-white/60" : "text-stone")}>{p.tagline}</span> : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Panel */}
      <div className="lg:col-span-8">
        <article key={pkg.slug} id="pkg-panel" role="tabpanel" aria-labelledby={`pkg-tab-${pkg.slug}`} className="animate-[rise_.7s_var(--ease-editorial)_both] overflow-hidden border border-line bg-paper shadow-[0_40px_80px_-50px_rgba(17,17,17,0.45)]">
          <div className="relative aspect-[16/9] overflow-hidden bg-ink text-ivory sm:aspect-[21/9]">
            {poster ? <Image src={poster.url} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" quality={75} className="object-cover object-[50%_25%] opacity-80" /> : null}
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/10" aria-hidden />
            <span className="pointer-events-none absolute -bottom-10 right-4 font-display text-[11rem] leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.35)] md:text-[14rem]" aria-hidden>
              {String(active + 1).padStart(2, "0")}
            </span>
            <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10">
              {pkg.highlighted ? <span className="eyebrow mb-3 w-fit border border-white/25 px-2 py-1 !text-[0.58rem] text-white/80">Most requested format</span> : null}
              <h3 className="font-display text-[2.6rem] leading-[0.95] md:text-[4rem]">{pkg.title}</h3>
              {pkg.tagline ? <p className="mt-3 max-w-lg text-white/75 md:text-lg">{pkg.tagline}</p> : null}
            </div>
          </div>

          <div className="grid gap-10 p-6 md:grid-cols-2 md:p-10">
            <div>
              {pkg.idealFor ? (
                <p className="text-sm text-stone">
                  <span className="font-semibold text-ink">Ideal for: </span>
                  {pkg.idealFor}
                </p>
              ) : null}
              {pkg.description ? <p className="mt-4 leading-relaxed text-ink/75">{pkg.description}</p> : null}
              {pkg.deliverables.length ? (
                <>
                  <p className="eyebrow mt-8 text-bronze-ink">What&apos;s included</p>
                  <ul className="mt-4 space-y-3">
                    {pkg.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-3">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-ink text-ivory">
                          <Check size={12} />
                        </span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>

            <div>
              {pkg.specs.length ? (
                <dl className="border-t border-line text-sm">
                  {pkg.specs.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-5 gap-3 border-b border-line py-3">
                      <dt className="col-span-2 text-stone">{k}</dt>
                      <dd className="col-span-3">{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {pkg.usage.length ? (
                <div className="mt-6">
                  <p className="eyebrow !text-[0.6rem] text-stone">Usage rights</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {pkg.usage.map((u) => (
                      <li key={u} className="rounded-full bg-mist px-3 py-1 text-xs text-ink/75">
                        {u}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {pkg.addOns.length ? (
                <div className="mt-6">
                  <p className="eyebrow !text-[0.6rem] text-stone">Add-ons</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {pkg.addOns.map((a) => (
                      <li key={a} className="rounded-full border border-line px-3 py-1 text-xs text-ink/75">
                        + {a}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-5 border-t border-line bg-ivory p-6 sm:flex-row sm:items-center sm:justify-between md:px-10">
            {pkg.price ? (
              <div>
                <p className="eyebrow !text-[0.6rem] text-stone">{pkg.price.label}</p>
                <p className="mt-1 font-display text-[2.6rem] leading-none tabular-nums">{formatINR(pkg.price.amount)}</p>
                {pkg.price.note ? <p className="mt-1 text-xs text-stone">{pkg.price.note}</p> : null}
              </div>
            ) : (
              <div>
                <p className="eyebrow !text-[0.6rem] text-stone">Commercials</p>
                <p className="mt-1 font-display text-[2rem] leading-none">Shared on request</p>
                <p className="mt-1 text-xs text-stone">Tailored to deliverables, usage rights and schedule.</p>
              </div>
            )}
            <CommercialRequestButton packages={options} defaultPackage={pkg.slug} label={pkg.ctaLabel} size="lg" />
          </div>
        </article>
      </div>
    </div>
  );
}
