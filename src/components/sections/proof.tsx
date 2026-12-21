import Link from "next/link";
import type { Brand } from "@prisma/client";
import type { getResults, getTestimonials } from "@/lib/data";
import { MediaFrame } from "../ui/media-frame";
import { SectionHeader } from "../ui/typography";

type Results = Awaited<ReturnType<typeof getResults>>;
type Testimonials = Awaited<ReturnType<typeof getTestimonials>>;

/** Verified campaign metrics only. Hidden when none are published. */
export function ImpactSection({ results, content, index = "13" }: { results: Results; content: { label: string; heading: string; note: string }; index?: string }) {
  if (!results.length) return null;
  return (
    <section className="theme-dark grain section-y">
      <div className="container-x">
        <SectionHeader index={index} label={content.label} heading={content.heading} dark />
        <ul className="mt-14 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((r) => (
            <li key={r.id} className="bg-ink p-6 md:p-8" data-reveal>
              <p className="font-display text-[3.4rem] leading-none tabular-nums text-ivory">{r.value}</p>
              <p className="eyebrow mt-4 text-bronze-soft">{r.metric}</p>
              <p className="mt-4 text-sm text-white/65">
                {r.project ? (
                  <Link href={`/projects/${r.project.slug}`} className="underline decoration-white/25 underline-offset-4 hover:text-white">
                    {r.campaign}
                  </Link>
                ) : (
                  r.campaign
                )}
              </p>
              <p className="mt-1 text-xs text-white/40">
                {r.reportingPeriod}
                {r.source ? ` · ${r.source}` : ""}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-white/40">{content.note}</p>
      </div>
    </section>
  );
}

/** Logos appear only with publishing permission confirmed in admin. */
export function LogoStrip({ brands, content, index = "14" }: { brands: Brand[]; content: { label: string; heading: string }; index?: string }) {
  if (!brands.length) return null;
  return (
    <section className="py-16 md:py-24">
      <div className="container-x">
        <SectionHeader index={index} label={content.label} heading={content.heading} />
        <ul className="mt-12 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((b) => {
            const inner = b.logoUrl ? (
              <MediaFrame src={b.logoUrl} alt={b.name} ratio="3/2" sizes="200px" className="bg-transparent" imgClassName="!object-contain p-6 grayscale opacity-70 transition duration-500 group-hover:grayscale-0 group-hover:opacity-100" />
            ) : (
              <span className="flex aspect-[3/2] items-center justify-center p-4 text-center font-display text-xl">{b.name}</span>
            );
            return (
              <li key={b.id} className="group border-b border-r border-line">
                {b.websiteUrl ? (
                  <a href={b.websiteUrl} target="_blank" rel="noopener noreferrer" aria-label={b.name}>
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Testimonials appear only with publishing permission confirmed in admin. */
export function TestimonialsSection({ testimonials, content, index = "15" }: { testimonials: Testimonials; content: { label: string; heading: string }; index?: string }) {
  if (!testimonials.length) return null;
  return (
    <section className="section-y bg-paper">
      <div className="container-x">
        <SectionHeader index={index} label={content.label} heading={content.heading} />
        <ul className="mt-14 grid gap-12 md:grid-cols-2">
          {testimonials.map((t) => (
            <li key={t.id} className="border-t border-line pt-8" data-reveal>
              <figure>
                <blockquote className="font-display text-[1.9rem] leading-[1.2] md:text-[2.2rem]">
                  <span className="text-bronze">“</span>
                  {t.quote}
                  <span className="text-bronze">”</span>
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4">
                  {t.photoUrl ? <MediaFrame src={t.photoUrl} alt={t.clientName} ratio="1/1" sizes="56px" className="w-14 rounded-full" /> : null}
                  <span>
                    <span className="block font-semibold">{t.clientName}</span>
                    <span className="block text-sm text-stone">{[t.designation, t.company].filter(Boolean).join(", ")}</span>
                    {t.project ? (
                      <Link href={`/projects/${t.project.slug}`} className="mt-1 block text-xs text-bronze-ink underline underline-offset-4">
                        {t.project.title}
                      </Link>
                    ) : null}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
