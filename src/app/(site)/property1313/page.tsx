import Image from "next/image";
import { CtaBand } from "@/components/sections/page-hero";
import { StatsGrid } from "@/components/sections/profiles";
import { JsonLd } from "@/components/site/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Instagram, Play } from "@/components/ui/icons";
import { TrackedAnchor } from "@/components/ui/tracked-anchor";
import { Eyebrow, RichText, SampleBadge } from "@/components/ui/typography";
import { ReelGallery } from "@/components/video/reel-gallery";
import { toReelItem } from "@/components/video/types";
import { CategoryMosaic } from "@/components/visual/category-mosaic";
import { ReelWall } from "@/components/visual/reel-wall";
import { getContent, getFeaturedReels, getProfile, getSettings, getStatistics } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { asStringArray, siteUrl } from "@/lib/utils";
import { getCategoryLinks, getPosters, instagramHandle } from "@/lib/visuals";

export async function generateMetadata() {
  const c = await getContent("page.property1313");
  const profile = await getProfile("property1313");
  return pageMetadata({ path: "/property1313", title: "Property1313", description: c.intro, image: profile?.coverUrl });
}

export default async function Property1313Page() {
  const [settings, content, profile, stats, reels, posters] = await Promise.all([
    getSettings(),
    getContent("page.property1313"),
    getProfile("property1313"),
    getStatistics("property1313"),
    getFeaturedReels(12),
    getPosters(16),
  ]);

  const categories = await getCategoryLinks(asStringArray(profile?.categories));
  const locations = asStringArray(profile?.audienceLocations);
  const showSample = settings.display.showPlaceholders && profile?.isPlaceholder;
  const instagramUrl = settings.social.property1313Instagram;
  const handle = instagramHandle(instagramUrl);
  const headline = stats.slice(0, 3);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Property1313",
          url: siteUrl("/property1313"),
          description: content.intro,
          sameAs: [instagramUrl, settings.social.property1313Youtube].filter(Boolean),
        }}
      />

      {/* ── Hero: wordmark + wall of work ─────────────────────── */}
      <section className="theme-dark grain relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute -left-40 top-1/3 size-[36rem] rounded-full bg-bronze/10 blur-[120px]" />
        <div className="container-x relative grid min-h-[100svh] items-center gap-10 pb-12 pt-28 lg:grid-cols-12 lg:gap-6 lg:pb-0 lg:pt-20">
          <div className="hero-rise relative z-10 lg:col-span-6">
            <p className="eyebrow flex items-center gap-4 text-bronze-soft">
              <span className="hairline w-10" aria-hidden />
              {content.label}
              {showSample ? <SampleBadge dark className="ml-1" /> : null}
            </p>
            <h1 className="mt-6 font-display text-[clamp(4.4rem,12vw,11rem)] leading-[0.8] tracking-[-0.035em]">
              <span className="block">Property</span>
              <span className="block italic text-bronze-soft">
                1313<span className="text-ivory not-italic">.</span>
              </span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70 md:text-xl">{content.intro}</p>

            {headline.length ? (
              <dl className="mt-10 grid max-w-xl grid-cols-3 gap-6 border-t border-white/15 pt-6">
                {headline.map((s) => (
                  <div key={s.id}>
                    <dd className="font-display text-[2.3rem] leading-none tabular-nums md:text-[3rem]">{s.value.replace(/ views$/i, "")}</dd>
                    <dt className="eyebrow mt-2 !text-[0.58rem] text-white/50">{s.label}</dt>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/collaborate?type=project_showcase" variant="light" size="lg" arrow trackEvent="collaboration_cta" trackLabel="p1313-hero">
                Showcase your project
              </ButtonLink>
              {instagramUrl ? (
                <ButtonLink href={instagramUrl} variant="outline-light" size="lg" trackEvent="instagram_click" trackLabel="p1313-hero">
                  <span className="inline-flex items-center gap-2.5 normal-case tracking-normal">
                    <Instagram size={17} /> {handle ?? "Instagram"}
                  </span>
                </ButtonLink>
              ) : null}
            </div>
          </div>

          <div className="relative h-[62svh] lg:col-span-6 lg:h-[100svh]">
            <ReelWall posters={posters} columns={3} className="absolute inset-0 hidden sm:grid" />
            <ReelWall posters={posters} columns={2} className="absolute inset-0 sm:hidden" />
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-ink to-transparent lg:block" />
          </div>
        </div>
      </section>

      {/* ── Manifesto ─────────────────────────────────────────── */}
      <section className="section-y relative overflow-hidden">
        <span aria-hidden className="pointer-events-none absolute -right-6 top-6 select-none font-display text-[18rem] italic leading-none text-ink/[0.035] md:text-[26rem]">
          1313
        </span>
        <div className="container-x relative grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4" data-reveal>
            <Eyebrow>About the platform</Eyebrow>
            <div className="mt-6 hidden h-px w-24 bg-bronze md:block" aria-hidden />
          </div>
          <div className="md:col-span-8">
            <div data-reveal>
              <RichText text={profile?.bio} className="max-w-3xl font-display text-[2rem] leading-[1.2] text-ink md:text-[2.9rem]" />
            </div>
            {locations.length ? (
              <ul className="mt-10 flex flex-wrap gap-2" aria-label="Audience locations" data-reveal>
                {locations.map((l) => (
                  <li key={l} className="rounded-full border border-ink/15 px-4 py-1.5 text-sm text-ink/70">
                    {l}
                  </li>
                ))}
              </ul>
            ) : null}
            <StatsGrid stats={stats} className="mt-14" />
          </div>
        </div>
      </section>

      {/* ── Categories ────────────────────────────────────────── */}
      {categories.length ? (
        <section className="section-y bg-paper">
          <div className="container-x">
            <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
              <div data-reveal>
                <Eyebrow>Coverage</Eyebrow>
                <h2 className="mt-5 font-display text-display-lg">{content.categoriesHeading}</h2>
              </div>
              <p className="max-w-sm text-stone" data-reveal>
                Six worlds, one lens — every story told on camera and produced to a cinematic standard.
              </p>
            </div>
            <CategoryMosaic items={categories} posters={posters} />
          </div>
        </section>
      ) : null}

      {/* ── Top content ───────────────────────────────────────── */}
      {reels.length ? (
        <section className="theme-dark grain section-y overflow-hidden">
          <div className="container-x">
            <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
              <div>
                <Eyebrow dark>Top-performing content</Eyebrow>
                <h2 className="mt-5 font-display text-display-lg">{content.workHeading}</h2>
              </div>
              {instagramUrl ? (
                <TrackedAnchor href={instagramUrl} event="instagram_click" label="p1313-top-content" className="inline-flex min-h-11 items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-white/80 hover:text-white">
                  <Instagram size={16} /> View all on Instagram
                </TrackedAnchor>
              ) : null}
            </div>
            <ReelGallery reels={reels.map(toReelItem)} />
          </div>
        </section>
      ) : null}

      {/* ── Instagram feed preview ────────────────────────────── */}
      {instagramUrl && posters.length >= 6 ? (
        <section className="section-y bg-mist">
          <div className="container-x grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5" data-reveal>
              <Eyebrow>Follow the stories</Eyebrow>
              <h2 className="mt-5 font-display text-display-lg">
                New homes, new stories —<span className="italic text-bronze"> every week.</span>
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/70">
                Walkthroughs, launches and conversations from across the Tricity, published first on Instagram.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <ButtonLink href={instagramUrl} size="lg" trackEvent="instagram_click" trackLabel="p1313-feed">
                  <span className="inline-flex items-center gap-2.5">
                    <Instagram size={17} /> Follow {handle}
                  </span>
                </ButtonLink>
                {stats[0] ? (
                  <span className="text-sm text-stone">
                    <strong className="font-display text-2xl text-ink">{stats[0].value}</strong> {stats[0].label.toLowerCase()}
                  </span>
                ) : null}
              </div>
            </div>
            <ul className="grid grid-cols-3 gap-2 md:gap-3 lg:col-span-7" data-reveal>
              {posters.slice(0, 6).map((p, i) => (
                <li key={p.url} className={i % 3 === 1 ? "translate-y-6 md:translate-y-10" : ""}>
                  <a href={p.href ?? instagramUrl} target="_blank" rel="noopener noreferrer" className="group relative block aspect-[4/5] overflow-hidden bg-ink" aria-label={`Watch on Instagram: ${p.title}`}>
                    <Image src={p.url} alt={p.alt} fill sizes="(min-width: 1024px) 18vw, 32vw" quality={70} className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-editorial)] group-hover:scale-105" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition-all duration-500 group-hover:bg-black/45 group-hover:opacity-100">
                      <span className="flex size-12 items-center justify-center rounded-full border border-white/50 backdrop-blur">
                        <Play size={16} className="translate-x-0.5" />
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand heading={content.ctaHeading} text={settings.legal.collaborationDisclaimer}>
        <ButtonLink href="/collaborate" variant="light" size="lg" arrow trackEvent="collaboration_cta" trackLabel="p1313-cta">
          Start collaboration
        </ButtonLink>
        <ButtonLink href="/commercial-kit" variant="outline-light" size="lg">
          Commercial kit
        </ButtonLink>
      </CtaBand>
    </>
  );
}
