import Image from "next/image";
import Link from "next/link";
import type { Industry } from "@prisma/client";
import type { ContentOf } from "@/lib/content-schema";
import type { PackageData } from "@/lib/data";
import { asStringArray, cn } from "@/lib/utils";
import { CommercialRequestButton } from "../forms/commercial-request";
import { MediaKitButton } from "../forms/media-kit";
import { ButtonLink } from "../ui/button";
import { ArrowRight, ArrowUpRight, WhatsApp } from "../ui/icons";
import { Lines, SectionHeader } from "../ui/typography";
import { FormatAccordion } from "../visual/format-accordion";
import { IndustryCloud } from "../visual/industry-cloud";
import { ReelWall } from "../visual/reel-wall";

type Format = ContentOf<"formats">["items"][number];
type PosterLike = { url: string; title?: string; alt?: string; href?: string | null; category?: string | null };

function SectionLabel({ index, label, dark }: { index: string; label: string; dark?: boolean }) {
  return (
    <div className={cn("mb-6 flex items-center gap-4", dark ? "text-bronze-soft" : "text-bronze-ink")}>
      <span className="eyebrow tabular-nums">{index}</span>
      <span className="hairline w-10" aria-hidden />
      <span className="eyebrow">{label}</span>
    </div>
  );
}

// ── 02 · Intro triptych ──────────────────────────────────────

const PILLAR_LINKS = ["/harjot-singh-bains", "/property1313", "/pacewalk"];

export function IntroSection({ content, posters = [], index = "02" }: { content: ContentOf<"home.intro">; posters?: PosterLike[]; index?: string }) {
  return (
    <section className="section-y relative overflow-hidden">
      <div className="container-x">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8" data-reveal>
            <SectionLabel index={index} label={content.label} />
            <h2 className="font-display text-display-xl">
              <Lines text={content.heading} />
            </h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-stone md:col-span-4 md:justify-self-end" data-reveal>
            {content.body}
          </p>
        </div>

        <ol className="mt-14 grid gap-3 md:mt-20 md:grid-cols-3">
          {content.pillars.map((p, i) => {
            const poster = posters.length ? posters[(i * 3) % posters.length] : null;
            return (
              <li key={p.title} data-reveal style={{ ["--reveal-delay" as string]: i * 120 }} className={cn(i === 1 && "md:translate-y-12")}>
                <Link href={PILLAR_LINKS[i] ?? "/collaborations"} className="group relative block aspect-[4/5] overflow-hidden bg-ink text-ivory">
                  {poster ? (
                    <Image src={poster.url} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" quality={70} className="object-cover opacity-60 transition-all duration-[1400ms] ease-[var(--ease-editorial)] group-hover:scale-105 group-hover:opacity-80" />
                  ) : (
                    <span className="media-placeholder is-dark absolute inset-0" />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/10" aria-hidden />
                  <span className="absolute left-6 top-5 flex items-center gap-3">
                    <span className="font-display text-5xl leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.6)]">{String(i + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="absolute right-5 top-5 flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/5 backdrop-blur transition-all duration-500 group-hover:rotate-45 group-hover:bg-ivory group-hover:text-ink">
                    <ArrowUpRight size={17} />
                  </span>
                  <span className="absolute inset-x-6 bottom-6">
                    <span className="eyebrow block !text-[0.6rem] text-bronze-soft">{["Presenter", "Platform", "Production"][i] ?? "Pillar"}</span>
                    <span className="mt-2 block font-display text-[2.8rem] leading-none md:text-[3.2rem]">{p.title}</span>
                    <span className="mt-3 block max-w-xs text-sm leading-relaxed text-white/70 transition-all duration-700 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                      {p.text}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// ── 08 · Industries ─────────────────────────────────────────

export function IndustriesSection({
  industries,
  content,
  posters = [],
  index = "08",
}: {
  industries: Industry[];
  content: ContentOf<"home.industries">;
  posters?: { url: string }[];
  index?: string;
}) {
  if (!industries.length) return null;
  const items = industries.map((ind) => ({
    name: ind.name,
    href: ind.portfolioCategorySlug ? `/portfolio?category=${ind.portfolioCategorySlug}` : "/collaborate",
  }));

  return (
    <section className="theme-dark grain section-y relative overflow-hidden" id="industries">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 size-[40rem] rounded-full bg-bronze/12 blur-[140px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-20 size-[32rem] rounded-full bg-bronze/8 blur-[120px]" />

      <div className="container-x relative">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7" data-reveal>
            <SectionLabel index={index} label={content.label} dark />
            <h2 className="font-display text-display-lg">
              <Lines text={content.heading} />
            </h2>
          </div>
          <div className="md:col-span-5 md:text-right" data-reveal>
            <p className="text-white/60 md:ml-auto md:max-w-sm">{content.text}</p>
            <p className="mt-5 inline-flex items-baseline gap-3 md:justify-end">
              <span className="font-display text-[3.4rem] leading-none tabular-nums text-ivory">{industries.length}</span>
              <span className="eyebrow !text-[0.6rem] text-white/45">industries & counting</span>
            </p>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-12 md:mt-20 md:pt-16" data-reveal>
          <IndustryCloud items={items} posters={posters} />
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between" data-reveal>
          <p className="font-display text-[1.6rem] italic leading-tight text-white/75 md:text-[2rem]">Don&apos;t see your industry?</p>
          <Link href="/collaborate" className="group inline-flex min-h-12 items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ivory">
            Tell us about your brand
            <span className="flex size-11 items-center justify-center rounded-full border border-white/25 transition-all duration-500 group-hover:border-bronze-soft group-hover:bg-bronze-soft group-hover:text-ink">
              <ArrowRight size={16} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

// ── 09 · Formats ─────────────────────────────────────────────

export function FormatsSection({
  formats,
  content,
  posters = [],
  index = "09",
  showCta = true,
}: {
  formats: Format[];
  content: { label: string; heading: string; text?: string; cta?: string };
  posters?: PosterLike[];
  index?: string;
  showCta?: boolean;
}) {
  return (
    <section className="section-y bg-paper" id="formats">
      <div className="container-x">
        <div className="mb-12 grid gap-8 md:mb-16 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7" data-reveal>
            <SectionLabel index={index} label={content.label} />
            <h2 className="font-display text-display-lg">
              <Lines text={content.heading} />
            </h2>
          </div>
          <div className="flex flex-col items-start gap-5 md:col-span-5 md:items-end md:text-right" data-reveal>
            {content.text ? <p className="max-w-sm leading-relaxed text-stone">{content.text}</p> : null}
            <div className="flex items-center gap-5">
              <span className="font-display text-[3rem] leading-none tabular-nums text-ink/80">{String(formats.length).padStart(2, "0")}</span>
              {showCta && content.cta ? (
                <ButtonLink href="/collaborations" variant="link" arrow>
                  {content.cta}
                </ButtonLink>
              ) : null}
            </div>
          </div>
        </div>
        <div data-reveal>
          <FormatAccordion formats={formats} posters={posters} />
        </div>
      </div>
    </section>
  );
}

// ── 10 · Process ────────────────────────────────────────────

export function ProcessSection({ content, capabilities = [], index = "10" }: { content: ContentOf<"home.process">; capabilities?: string[]; index?: string }) {
  return (
    <section className="theme-dark grain section-y relative overflow-hidden" id="process">
      <div aria-hidden className="pointer-events-none absolute left-1/3 top-0 size-[40rem] rounded-full bg-bronze/10 blur-[150px]" />
      <div className="container-x relative">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8" data-reveal>
            <SectionLabel index={index} label={content.label} dark />
            <h2 className="font-display text-display-xl">
              <Lines text={content.heading} />
            </h2>
          </div>
          <p className="eyebrow !text-[0.62rem] text-white/40 md:col-span-4 md:text-right" data-reveal>
            {content.steps.length} stages · scroll →
          </p>
        </div>
      </div>

      <div className="relative mt-14 md:mt-20" data-reveal>
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-[3.4rem] h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <ol className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-px-[clamp(1.25rem,4vw,3rem)] px-[clamp(1.25rem,4vw,3rem)] pb-4">
          {content.steps.map((s, i) => (
            <li key={s.title} className="group relative w-[76vw] shrink-0 snap-start pr-8 sm:w-[42vw] md:w-[30vw] lg:w-[21vw] xl:w-[18vw]">
              <span className="block font-display text-[5.5rem] leading-none text-transparent transition-colors duration-500 [-webkit-text-stroke:1px_rgba(255,255,255,0.28)] group-hover:[-webkit-text-stroke:1px_rgba(201,176,138,0.9)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span aria-hidden className="absolute left-0 top-[3.1rem] size-2.5 rounded-full border border-bronze-soft bg-ink transition-colors duration-500 group-hover:bg-bronze-soft" />
              <h3 className="mt-5 font-display text-[1.9rem] leading-none text-ivory">{s.title}</h3>
              <p className="mt-3 max-w-[16rem] text-[0.95rem] leading-relaxed text-white/55">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>

      {capabilities.length ? (
        <div aria-hidden className="relative mt-16 overflow-hidden border-y border-white/10 py-6 md:mt-24">
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-[clamp(2rem,5vw,4.2rem)] italic leading-none text-white/80">
            {[...capabilities, ...capabilities].map((item, i) => (
              <span key={i} className="flex items-center gap-10">
                {item}
                <span className="not-italic text-bronze-soft">×</span>
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

// ── Capabilities (used on inner pages) ──────────────────────

export function CapabilitiesSection({ content, index = "11" }: { content: ContentOf<"home.capabilities">; index?: string }) {
  const items = asStringArray(content.items);
  return (
    <section className="section-y overflow-hidden">
      <div aria-hidden className="mb-16 overflow-hidden border-y border-line py-6 md:mb-24">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-[clamp(2.5rem,6vw,5rem)] italic leading-none text-ink/85">
          {[...items, ...items].map((item, i) => (
            <span key={i} className="flex items-center gap-10">
              {item}
              <span className="text-bronze not-italic">×</span>
            </span>
          ))}
        </div>
      </div>
      <div className="container-x">
        <SectionHeader index={index} label={content.label} heading={content.heading} text={content.text} />
        <ul className="mt-14 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <li key={item} className="flex items-center gap-5 border-b border-line py-4 sm:pr-8">
              <span className="eyebrow tabular-nums !text-[0.6rem] text-bronze-ink">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[1.02rem]">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── 12 · Commercial CTA ─────────────────────────────────────

export function CommercialCtaSection({
  content,
  packages,
  gateEnabled,
  mediaKitEnabled,
  disclaimer,
  posters = [],
  index = "12",
}: {
  content: ContentOf<"home.commercialCta">;
  packages: PackageData[];
  gateEnabled: boolean;
  mediaKitEnabled: boolean;
  disclaimer: string;
  posters?: PosterLike[];
  index?: string;
}) {
  return (
    <section className="theme-dark grain relative overflow-hidden py-24 md:py-36" id="commercials">
      {posters.length ? <ReelWall posters={posters.map((p) => ({ url: p.url, alt: "", title: "", href: null, category: null }))} columns={5} className="absolute inset-0 opacity-[0.16]" /> : null}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_50%,rgba(17,17,17,0.97)_35%,rgba(17,17,17,0.65)_100%)]" />
      <div className="container-x relative text-center">
        <div className="flex justify-center" data-reveal>
          <SectionLabel index={index} label={content.label} dark />
        </div>
        <h2 className="mx-auto max-w-4xl font-display text-display-xl" data-reveal>
          <Lines text={content.heading} />
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/65" data-reveal>
          {content.text}
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row" data-reveal>
          <CommercialRequestButton packages={packages.map((p) => ({ slug: p.slug, title: p.title }))} label={content.primaryCta} variant="light" />
          {mediaKitEnabled ? <MediaKitButton gateEnabled={gateEnabled} label={content.secondaryCta} variant="outline-light" /> : null}
        </div>

        {packages.length ? (
          <ul className="mx-auto mt-14 flex max-w-4xl flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-white/10 pt-8" data-reveal aria-label="Packages">
            {packages.map((p, i) => (
              <li key={p.slug} className="flex items-center gap-3">
                <Link href="/commercial-kit#packages" className="font-display text-[1.4rem] italic text-white/75 transition-colors hover:text-bronze-soft md:text-[1.7rem]">
                  {p.title}
                </Link>
                {i < packages.length - 1 ? <span className="text-bronze-soft/50" aria-hidden>×</span> : null}
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mx-auto mt-6 max-w-2xl text-xs leading-relaxed text-white/35">{disclaimer}</p>
      </div>
    </section>
  );
}

// ── 17 · Locations ──────────────────────────────────────────

export function LocationsSection({ content, travelDisclaimer, index = "17" }: { content: ContentOf<"home.locations">; travelDisclaimer: string; index?: string }) {
  const cities = asStringArray(content.tricityCities);
  const items = asStringArray(content.outstationItems);
  const [hub, ...around] = cities;

  return (
    <section className="section-y relative overflow-hidden" id="locations">
      <div className="container-x grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div data-reveal>
            <SectionLabel index={index} label={content.label} />
            <h2 className="font-display text-display-lg">
              <Lines text={content.heading} />
            </h2>
          </div>

          <div className="mt-10 border-t border-line pt-8" data-reveal>
            <p className="eyebrow text-bronze-ink">{content.tricityTitle}</p>
            <p className="mt-3 text-stone">{content.tricityText}</p>
          </div>

          <div className="mt-8 border-t border-line pt-8" data-reveal>
            <p className="eyebrow text-bronze-ink">{content.outstationTitle}</p>
            <p className="mt-3 text-stone">{content.outstationText}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {items.map((c) => (
                <li key={c} className="rounded-full border border-ink/15 bg-paper px-3.5 py-1.5 text-sm text-ink/75">
                  {c}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs leading-relaxed text-stone">{travelDisclaimer}</p>
          </div>
        </div>

        {/* Radar map */}
        <div className="lg:col-span-7" data-reveal>
          <div className="relative mx-auto aspect-square w-full max-w-[36rem]" role="img" aria-label={`Regular shoots in ${cities.join(", ")}; outstation shoots on request.`}>
            {[100, 72, 44].map((size, i) => (
              <span
                key={size}
                aria-hidden
                className={cn("absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border", i === 0 ? "border-dashed border-ink/15" : "border-ink/12")}
                style={{ width: `${size}%`, height: `${size}%` }}
              />
            ))}
            <span aria-hidden className="absolute left-1/2 top-1/2 size-[72%] -translate-x-1/2 -translate-y-1/2 animate-[spin_14s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,rgba(140,107,66,0.28),transparent_22%)]" />

            {hub ? (
              <span className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                <span className="relative flex size-4">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-bronze opacity-50" />
                  <span className="relative inline-flex size-4 rounded-full border-2 border-ivory bg-bronze" />
                </span>
                <span className="mt-2 whitespace-nowrap font-display text-[1.8rem] leading-none md:text-[2.4rem]">{hub}</span>
              </span>
            ) : null}

            {around.map((city, i) => {
              const angle = (-90 + (360 / around.length) * i + 30) * (Math.PI / 180);
              const r = 36;
              return (
                <span key={city} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${50 + r * Math.cos(angle)}%`, top: `${50 + r * Math.sin(angle)}%` }}>
                  <span className="size-2.5 rounded-full bg-ink" aria-hidden />
                  <span className="mt-1.5 whitespace-nowrap font-display text-[1.25rem] italic leading-none text-ink/80 md:text-[1.6rem]">{city}</span>
                </span>
              );
            })}

            <span className="absolute bottom-[3%] right-[4%] rounded-full border border-ink/15 bg-ivory px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-stone">
              Outstation · on request
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Start collaboration (used on inner pages) ───────────────

export function StartCollabSection({
  content,
  formats,
  availability,
  index = "19",
}: {
  content: ContentOf<"home.startCollab">;
  formats: Format[];
  availability: React.ReactNode;
  index?: string;
}) {
  return (
    <section className="section-y bg-paper" id="start">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <div data-reveal>
            <SectionLabel index={index} label={content.label} />
          </div>
          <h2 className="font-display text-display-lg" data-reveal>
            <Lines text={content.heading} />
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-stone" data-reveal>
            {content.text}
          </p>
          <div className="mt-8 flex flex-col items-start gap-4" data-reveal>
            <ButtonLink href="/collaborate" size="lg" arrow trackEvent="collaboration_cta" trackLabel="start-section">
              {content.cta}
            </ButtonLink>
            <Link href="/commercial-kit#request" className="text-sm text-ink/70 underline decoration-ink/25 underline-offset-4 hover:text-ink">
              {content.commercialCta}
            </Link>
            {availability}
          </div>
        </div>
        <div className="md:col-span-7">
          <ul className="grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2" data-reveal>
            {formats.map((f) => (
              <li key={f.key} className="bg-paper">
                <Link href={`/collaborate?type=${f.key}`} className="group flex min-h-20 items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-ivory">
                  <span>
                    <span className="block font-display text-[1.6rem] leading-none">{f.title}</span>
                    <span className="mt-1.5 block text-xs text-stone">{asStringArray(f.idealFor).slice(0, 3).join(" · ")}</span>
                  </span>
                  <ArrowRight size={18} className="shrink-0 text-bronze transition-transform duration-500 group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// ── 20 · Final CTA ──────────────────────────────────────────

export function FinalCtaSection({ content, whatsappHref, posters = [], className }: { content: ContentOf<"home.finalCta">; whatsappHref: string | null; posters?: PosterLike[]; className?: string }) {
  return (
    <section className={cn("theme-dark grain relative overflow-hidden border-b border-white/10 py-24 md:py-40", className)}>
      {posters.length ? (
        <div aria-hidden className="absolute inset-y-0 right-0 hidden w-[45%] opacity-40 md:block">
          <ReelWall posters={posters.map((p) => ({ url: p.url, alt: "", title: "", href: null, category: null }))} columns={3} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-ink/20" />
        </div>
      ) : (
        <span className="pointer-events-none absolute -right-[4vw] -top-[10vw] font-display text-[44vw] italic leading-none text-white/[0.03]" aria-hidden>
          ×
        </span>
      )}
      <div className="container-x relative">
        <p className="eyebrow flex items-center gap-4 text-bronze-soft" data-reveal>
          <span className="hairline w-10" aria-hidden />
          Collaborate
        </p>
        <h2 className="mt-6 max-w-5xl font-display text-display-2xl" data-reveal>
          <Lines text={content.heading} />
        </h2>
        <div className="mt-10 flex max-w-3xl flex-col gap-8">
          <p className="max-w-md text-lg leading-relaxed text-white/65" data-reveal>
            {content.text}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row" data-reveal>
            <ButtonLink href="/collaborate" variant="light" size="lg" arrow trackEvent="collaboration_cta" trackLabel="final-cta">
              {content.primaryCta}
            </ButtonLink>
            {whatsappHref ? (
              <ButtonLink href={whatsappHref} variant="outline-light" size="lg" trackEvent="whatsapp_click" trackLabel="final-cta">
                <span className="inline-flex items-center gap-3">
                  <WhatsApp size={18} /> {content.secondaryCta}
                </span>
              </ButtonLink>
            ) : (
              <ButtonLink href="/commercial-kit" variant="outline-light" size="lg">
                Commercial kit
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
