import Image from "next/image";
import { Suspense } from "react";
import { MediaKitNotice } from "@/components/commercial/media-kit-notice";
import { PackageExplorer, type ExplorerPackage } from "@/components/commercial/package-explorer";
import { CommercialRequestForm } from "@/components/forms/commercial-request";
import { MediaKitButton, MediaKitForm } from "@/components/forms/media-kit";
import { FaqList } from "@/components/sections/faq";
import { AvailabilityNote } from "@/components/sections/profiles";
import { buttonClasses } from "@/components/ui/button-styles";
import { TrackedAnchor } from "@/components/ui/tracked-anchor";
import { WhatsApp } from "@/components/ui/icons";
import { Eyebrow } from "@/components/ui/typography";
import { ReelWall } from "@/components/visual/reel-wall";
import { CAMPAIGN_SCOPES, USAGE_DURATIONS, USAGE_SCOPES } from "@/lib/constants";
import { getContent, getFaqs, getPackages, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { asArray, asStringArray, cn, whatsappHref } from "@/lib/utils";
import { getPosters } from "@/lib/visuals";

export async function generateMetadata() {
  const c = await getContent("page.commercialKit");
  return pageMetadata({ path: "/commercial-kit", title: "Commercial Kit", description: c.intro });
}

const USAGE_EXPLAINERS: Record<string, { text: string; included: boolean }> = {
  organic: { text: "Publishing on the agreed collaboration channels.", included: true },
  brand_social: { text: "Reposting on the brand's own social profiles.", included: false },
  website: { text: "Embedding on the brand's website and landing pages.", included: false },
  paid_ads: { text: "Running the content as Meta, Google or other paid ads.", included: false },
};

export default async function CommercialKitPage() {
  const [settings, content, packages, faqs, posters] = await Promise.all([getSettings(), getContent("page.commercialKit"), getPackages(), getFaqs(), getPosters(16)]);
  const packageOptions = packages.map((p) => ({ slug: p.slug, title: p.title }));
  const commercialFaqs = faqs.filter((f) => f.group === "commercial" || f.group === "rights");
  const wa = whatsappHref(settings.contact.whatsappNumber, settings.contact.whatsappMessage);

  const explorer: ExplorerPackage[] = packages.map((p) => ({
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    description: p.description,
    idealFor: p.idealFor,
    deliverables: asStringArray(p.deliverables),
    specs: (
      [
        ["Videos", p.videos],
        ["Reels", p.reels],
        ["Stories", p.stories],
        ["Shoot duration", p.shootDuration],
        ["Harjot appearance", p.harjotAppearance],
        ["Crew", p.crew],
        ["Editing", p.editing],
        ["Posting", p.posting],
        ["Collaboration post", p.collaborationPost],
        ["Turnaround", p.turnaround],
        ["Paid ad rights", p.paidAdRights],
        ["Travel", p.travel],
      ] as [string, string | null][]
    ).filter((row): row is [string, string] => Boolean(row[1]) && row[1] !== "—"),
    usage: asArray<{ scope?: string; duration?: string }>(p.usageRights).map((u) => {
      const scope = USAGE_SCOPES.find((s) => s.value === u.scope)?.label ?? u.scope ?? "";
      const duration = u.duration && u.duration !== "custom" ? ` · ${USAGE_DURATIONS.find((d) => d.value === u.duration)?.label}` : "";
      return `${scope}${duration}`;
    }),
    addOns: asStringArray(p.addOns),
    price: p.showPrice && p.priceAmount ? { label: p.priceLabel || "Starting from", amount: p.priceAmount, note: p.priceNote } : null,
    ctaLabel: p.ctaLabel || "Request commercials",
    highlighted: p.isHighlighted,
  }));

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="theme-dark grain relative overflow-hidden">
        <ReelWall posters={posters} columns={4} className="absolute inset-0 opacity-[0.22]" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(80%_70%_at_20%_80%,#111_35%,rgba(17,17,17,0.55)_75%,rgba(17,17,17,0.2)_100%)]" />
        <div className="container-x relative flex min-h-[92svh] flex-col justify-end pb-14 pt-36 md:pb-20">
          <div className="hero-rise">
            <p className="eyebrow flex items-center gap-4 text-bronze-soft">
              <span className="hairline w-10" aria-hidden />
              {content.label}
            </p>
            <h1 className="mt-6 max-w-5xl font-display text-display-2xl">
              {content.heading}
              <span className="block italic text-bronze-soft">{content.subheading}</span>
            </h1>
          </div>

          <div className="mt-12 grid gap-8 border-t border-white/15 pt-8 md:grid-cols-12 md:items-end">
            <p className="text-lg leading-relaxed text-white/70 md:col-span-6 md:text-xl">{content.intro}</p>
            <div className="md:col-span-6 md:justify-self-end">
              <div className="flex flex-wrap gap-3">
                <a href="#packages" className={buttonClasses("light", "lg")}>
                  Explore packages
                </a>
                <a href="#request" className={buttonClasses("outline-light", "lg")}>
                  Request commercials
                </a>
              </div>
              <AvailabilityNote settings={settings} dark className="mt-5" />
            </div>
          </div>

          <dl className="mt-10 grid max-w-3xl grid-cols-3 gap-6">
            {[
              [String(packages.length).padStart(2, "0"), "Collaboration packages"],
              [String(USAGE_SCOPES.length).padStart(2, "0"), "Usage licences"],
              [String(CAMPAIGN_SCOPES.length).padStart(2, "0"), "Campaign scopes"],
            ].map(([v, l]) => (
              <div key={l} className="border-l border-white/15 pl-4">
                <dd className="font-display text-[2.4rem] leading-none tabular-nums">{v}</dd>
                <dt className="eyebrow mt-2 !text-[0.58rem] text-white/50">{l}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── How commercials work ─────────────────────────────── */}
      <section className="border-b border-line py-16 md:py-20">
        <div className="container-x">
          <p className="eyebrow text-bronze-ink">{content.stepsHeading}</p>
          <ol className="relative mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            <span aria-hidden className="absolute left-0 right-0 top-5 hidden h-px bg-gradient-to-r from-bronze via-line to-transparent lg:block" />
            {content.steps.map((s, i) => (
              <li key={s.title} className="relative" data-reveal style={{ ["--reveal-delay" as string]: i * 90 }}>
                <span className="relative flex size-10 items-center justify-center rounded-full border border-bronze bg-ivory font-display text-lg italic text-bronze-ink">{i + 1}</span>
                <h3 className="mt-5 font-display text-[1.9rem] leading-none">{s.title}</h3>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Packages ─────────────────────────────────────────── */}
      {explorer.length ? (
        <section className="section-y scroll-mt-20" id="packages" aria-labelledby="packages-heading">
          <div className="container-x">
            <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
              <div>
                <Eyebrow>Packages</Eyebrow>
                <h2 id="packages-heading" className="mt-5 font-display text-display-lg">
                  Choose your
                  <span className="italic text-bronze"> format.</span>
                </h2>
              </div>
              <p className="max-w-sm text-stone">{settings.legal.commercialDisclaimer}</p>
            </div>
            <PackageExplorer packages={explorer} posters={posters} />
          </div>
        </section>
      ) : null}

      {/* ── Scope marquee ────────────────────────────────────── */}
      <div aria-hidden className="overflow-hidden border-y border-line bg-paper py-7">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap font-display text-[clamp(2.2rem,5vw,4.2rem)] italic leading-none text-ink/85">
          {[...CAMPAIGN_SCOPES, ...CAMPAIGN_SCOPES].map((s, i) => (
            <span key={i} className="flex items-center gap-12">
              {s.label}
              <span className="not-italic text-bronze">×</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── Usage rights matrix ──────────────────────────────── */}
      <section className="theme-dark grain section-y relative overflow-hidden" id="usage-rights">
        <div aria-hidden className="pointer-events-none absolute -left-40 bottom-0 size-[36rem] rounded-full bg-bronze/10 blur-[130px]" />
        <div className="container-x relative grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow dark>Rights</Eyebrow>
            <h2 className="mt-5 font-display text-display-lg">{content.usageHeading}</h2>
            <p className="mt-6 leading-relaxed text-white/60">{content.usageText}</p>
          </div>

          <div className="lg:col-span-8">
            <div className="hidden grid-cols-12 gap-4 border-b border-white/15 pb-4 md:grid">
              <span className="eyebrow col-span-5 !text-[0.6rem] text-white/40">Licence</span>
              <span className="col-span-7 grid grid-cols-5 gap-1">
                {USAGE_DURATIONS.map((d) => (
                  <span key={d.value} className="eyebrow text-center !text-[0.58rem] text-white/40">
                    {d.label}
                  </span>
                ))}
              </span>
            </div>
            <ul>
              {USAGE_SCOPES.map((s, i) => {
                const info = USAGE_EXPLAINERS[s.value];
                return (
                  <li key={s.value} className="grid gap-4 border-b border-white/10 py-7 md:grid-cols-12 md:items-center" data-reveal style={{ ["--reveal-delay" as string]: i * 80 }}>
                    <div className="md:col-span-5">
                      <div className="flex items-baseline gap-3">
                        <span className="eyebrow tabular-nums !text-[0.6rem] text-bronze-soft">{String(i + 1).padStart(2, "0")}</span>
                        <span className="font-display text-[1.9rem] leading-none">{s.label}</span>
                      </div>
                      <p className="mt-2 pl-8 text-sm text-white/55">{info.text}</p>
                    </div>
                    <div className="md:col-span-7">
                      {info.included ? (
                        <div className="relative flex h-11 items-center rounded-full border border-bronze-soft/40 bg-bronze-soft/10 px-5">
                          <span className="size-2 rounded-full bg-bronze-soft" aria-hidden />
                          <span className="ml-3 text-sm text-ivory">Included on agreed channels</span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-5 gap-1" aria-label={`${s.label}: licensed for a defined term`}>
                          {USAGE_DURATIONS.map((d, j) => (
                            <span key={d.value} className="flex h-11 flex-col items-center justify-center border border-white/12 bg-white/[0.03] transition-colors hover:border-bronze-soft/60 hover:bg-bronze-soft/10">
                              <span className={cn("size-1.5 rounded-full", j === USAGE_DURATIONS.length - 1 ? "bg-white/30" : "bg-bronze-soft/80")} aria-hidden />
                              <span className="mt-1 text-[0.6rem] text-white/45 md:hidden">{d.label}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-xs text-white/40">Paid-advertising rights are always licensed for a defined term — never assumed or perpetual.</p>
          </div>
        </div>
      </section>

      {/* ── Media kit ────────────────────────────────────────── */}
      {settings.mediaKit.enabled ? (
        <section className="section-y relative scroll-mt-20 overflow-hidden bg-mist" id="media-kit">
          <div className="container-x grid items-center gap-16 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative mx-auto w-full max-w-[22rem] py-6 [perspective:1800px]">
                <div aria-hidden className="absolute inset-x-8 bottom-0 top-10 translate-x-6 rotate-3 bg-ink/15" />
                <div className="relative aspect-[3/4] overflow-hidden bg-ink text-ivory shadow-[40px_60px_80px_-40px_rgba(17,17,17,0.55)] transition-transform duration-700 [transform:rotateY(-14deg)_rotateX(4deg)] hover:[transform:rotateY(-4deg)_rotateX(1deg)]">
                  {posters[0] ? <Image src={posters[0].url} alt="" fill sizes="360px" quality={70} className="object-cover opacity-55" /> : null}
                  <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-ink/40 to-ink" aria-hidden />
                  <span className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-bronze-soft/70 to-transparent" aria-hidden />
                  <div className="absolute inset-0 flex flex-col justify-between p-7">
                    <p className="text-[0.55rem] font-bold tracking-[0.22em]">
                      PROPERTY1313 <span className="font-display text-sm italic text-bronze-soft">×</span> HARJOT SINGH BAINS
                    </p>
                    <div>
                      <p className="eyebrow !text-[0.55rem] text-bronze-soft">Collaborations</p>
                      <p className="mt-2 font-display text-[3.6rem] leading-[0.9]">
                        Media
                        <br />
                        <span className="italic">Kit</span>
                      </p>
                      <p className="mt-4 text-[0.62rem] tracking-[0.18em] text-white/55">STRATEGY & PRODUCTION BY PACEWALK</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Eyebrow>Download</Eyebrow>
              <h2 className="mt-5 font-display text-display-lg">{content.mediaKitHeading}</h2>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink/70">{content.mediaKitText}</p>
              {settings.mediaKit.lastUpdatedLabel ? <p className="mt-2 text-xs text-stone">{settings.mediaKit.lastUpdatedLabel}</p> : null}
              <div className="mt-8 border border-line bg-ivory p-6 shadow-[0_30px_60px_-45px_rgba(17,17,17,0.4)] md:p-8">
                <Suspense fallback={null}>
                  <MediaKitNotice />
                </Suspense>
                {settings.mediaKit.gateEnabled ? <MediaKitForm /> : <MediaKitButton gateEnabled={false} variant="primary" />}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ── Request commercials ──────────────────────────────── */}
      <section className="section-y scroll-mt-20" id="request">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Eyebrow>Request</Eyebrow>
              <h2 className="mt-5 font-display text-display-lg">{content.requestHeading}</h2>
              <p className="mt-5 leading-relaxed text-stone">{content.requestText}</p>
              <ul className="mt-8 space-y-3 border-t border-line pt-6 text-sm">
                {["A reply from the collaboration team", "Commercials matched to your scope", "No obligation until agreed in writing"].map((t) => (
                  <li key={t} className="flex items-center gap-3">
                    <span className="size-1.5 rounded-full bg-bronze" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
              {wa ? (
                <TrackedAnchor href={wa} event="whatsapp_click" label="commercial-kit" className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                  <WhatsApp size={18} /> Prefer WhatsApp?
                </TrackedAnchor>
              ) : null}
            </div>
          </div>
          <div className="relative lg:col-span-8">
            <div aria-hidden className="absolute -inset-3 -z-10 hidden bg-gradient-to-br from-bronze/15 via-transparent to-transparent md:block" />
            <div className="border border-line bg-paper p-5 shadow-[0_40px_80px_-55px_rgba(17,17,17,0.5)] sm:p-8 md:p-12">
              <CommercialRequestForm packages={packageOptions} />
            </div>
          </div>
        </div>
      </section>

      {commercialFaqs.length ? (
        <section className="section-y border-t border-line bg-paper">
          <div className="container-x grid gap-12 md:grid-cols-12">
            <div className="md:col-span-4">
              <Eyebrow>FAQ</Eyebrow>
              <h2 className="mt-5 font-display text-display-md">Commercial questions</h2>
            </div>
            <div className="md:col-span-8">
              <FaqList faqs={commercialFaqs} />
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
