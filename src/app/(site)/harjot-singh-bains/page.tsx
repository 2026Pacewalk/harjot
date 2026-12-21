import { ProjectCard } from "@/components/portfolio/project-card";
import { AvailabilityNote } from "@/components/sections/profiles";
import { JsonLd } from "@/components/site/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Instagram } from "@/components/ui/icons";
import { TrackedAnchor } from "@/components/ui/tracked-anchor";
import { Eyebrow, RichText, SampleBadge } from "@/components/ui/typography";
import { ReelGallery } from "@/components/video/reel-gallery";
import { toReelItem } from "@/components/video/types";
import { CategoryMosaic } from "@/components/visual/category-mosaic";
import { CoverFan } from "@/components/visual/cover-fan";
import { ReelWall } from "@/components/visual/reel-wall";
import { getContent, getFeaturedReels, getPortfolio, getProfile, getSettings, getStatistics } from "@/lib/data";
import { absolute, pageMetadata } from "@/lib/seo";
import { asStringArray, siteUrl, slugify } from "@/lib/utils";
import { getPosters, instagramHandle, type CategoryLink } from "@/lib/visuals";

export async function generateMetadata() {
  const profile = await getProfile("harjot");
  return pageMetadata({
    path: "/harjot-singh-bains",
    title: "Harjot Singh Bains",
    description: profile?.shortIntro,
    image: profile?.coverUrl || profile?.photoUrl,
    type: "profile",
  });
}

/** Maps presentation categories to the matching collaboration format. */
const FORMAT_FOR: [RegExp, string][] = [
  [/showcase/i, "project_showcase"],
  [/walkthrough|tour/i, "property_tour"],
  [/brand/i, "brand_feature"],
  [/conversation|interview/i, "interview"],
  [/lifestyle|experience/i, "experience"],
  [/event/i, "event"],
  [/product/i, "product_integration"],
];

export default async function HarjotPage() {
  const [settings, content, profile, stats, platformStats, reels, projects, posters] = await Promise.all([
    getSettings(),
    getContent("page.harjot"),
    getProfile("harjot"),
    getStatistics("harjot"),
    getStatistics("property1313"),
    getFeaturedReels(24),
    getPortfolio(),
    getPosters(16),
  ]);

  const name = profile?.name ?? "Harjot Singh Bains";
  const [first, ...rest] = name.split(" ");
  const last = rest.pop() ?? "";
  const middle = rest.join(" ");
  const interests = asStringArray(profile?.interests);
  const categories = asStringArray(profile?.categories);
  const featured = reels.filter((r) => r.harjotFeatured);
  const onCamera = (featured.length ? featured : reels).slice(0, 10);
  const selected = projects.filter((p) => p.harjotFeatured).slice(0, 3);
  const showSample = settings.display.showPlaceholders && profile?.isPlaceholder;
  const instagramUrl = settings.social.harjotInstagram || settings.social.property1313Instagram;
  const reach = stats.length ? stats : platformStats;
  const socials = [settings.social.harjotInstagram, settings.social.harjotYoutube, settings.social.harjotX].filter(Boolean);

  const presents: CategoryLink[] = categories.map((label) => {
    const type = FORMAT_FOR.find(([re]) => re.test(label))?.[1];
    return { label, slug: slugify(label), href: type ? `/collaborate?type=${type}` : "/collaborations" };
  });
  const ticker = [...categories, ...interests, "On camera", "Presenter-led"];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name,
          url: siteUrl("/harjot-singh-bains"),
          description: profile?.shortIntro ?? undefined,
          image: absolute(profile?.photoUrl),
          sameAs: socials,
        }}
      />

      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="theme-dark grain relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute right-[-10rem] top-10 size-[42rem] rounded-full bg-bronze/15 blur-[150px]" />
        <div className="container-x relative grid min-h-[100svh] items-center gap-14 pb-10 pt-32 lg:grid-cols-12 lg:gap-8 lg:pt-24">
          <div className="hero-rise relative z-10 lg:col-span-7">
            <p className="eyebrow flex items-center gap-4 text-bronze-soft">
              <span className="hairline w-10" aria-hidden />
              {content.label}
              {showSample ? <SampleBadge dark className="ml-1" /> : null}
            </p>
            <h1 className="mt-8 font-display text-[clamp(4.2rem,11.5vw,10.5rem)] leading-[0.82] tracking-[-0.035em]">
              <span className="block">{first}</span>
              {middle ? <span className="block pl-[0.6em] italic text-bronze-soft">{middle}</span> : null}
              <span className="block">
                {last}
                <span className="text-bronze-soft">.</span>
              </span>
            </h1>
            {profile?.title ? <p className="eyebrow mt-8 text-white/55">{profile.title}</p> : null}
            {profile?.tagline ? <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/75 md:text-xl">{profile.tagline}</p> : null}
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink href="/collaborate" variant="light" size="lg" arrow trackEvent="collaboration_cta" trackLabel="harjot-hero">
                Feature your project
              </ButtonLink>
              {instagramUrl ? (
                <ButtonLink href={instagramUrl} variant="outline-light" size="lg" trackEvent="instagram_click" trackLabel="harjot-hero">
                  <span className="inline-flex items-center gap-2.5 normal-case tracking-normal">
                    <Instagram size={17} /> {instagramHandle(instagramUrl) ?? "Instagram"}
                  </span>
                </ButtonLink>
              ) : null}
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <CoverFan posters={posters} photo={profile?.photoUrl ? { url: profile.photoUrl, alt: profile.photoAlt ?? name } : null} />
            <p className="mt-10 text-center text-xs tracking-wide text-white/40">Hover to spread · recent work on camera</p>
          </div>
        </div>

        {ticker.length > 2 ? (
          <div aria-hidden className="relative overflow-hidden border-t border-white/10 py-5">
            <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-[clamp(1.6rem,3vw,2.6rem)] italic leading-none text-white/70">
              {[...ticker, ...ticker, ...ticker].map((t, i) => (
                <span key={i} className="flex items-center gap-10">
                  {t}
                  <span className="not-italic text-bronze-soft">×</span>
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* ── Pull quote ────────────────────────────────────────── */}
      {profile?.shortIntro ? (
        <section className="section-y relative overflow-hidden">
          <div className="container-x relative grid gap-12 md:grid-cols-12">
            <div className="md:col-span-3" data-reveal>
              <Eyebrow>Profile</Eyebrow>
              <AvailabilityNote settings={settings} className="mt-6 max-w-[14rem]" />
            </div>
            <div className="relative md:col-span-9">
              <span aria-hidden className="pointer-events-none absolute -left-3 -top-24 -z-10 select-none font-display text-[16rem] leading-none text-bronze/15 md:-left-10 md:-top-36 md:text-[24rem]">
                “
              </span>
              <blockquote className="font-display text-[2.1rem] leading-[1.15] tracking-[-0.01em] md:text-[3.6rem]" data-reveal>
                {profile.shortIntro}
              </blockquote>
              {profile.bio && profile.bio !== profile.shortIntro ? (
                <div className="mt-10 grid gap-8 md:grid-cols-2" data-reveal>
                  <RichText text={profile.bio} className="text-lg leading-relaxed text-ink/70" />
                  {interests.length ? (
                    <div>
                      <p className="eyebrow text-stone">Professional interests</p>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {interests.map((i) => (
                          <li key={i} className="rounded-full border border-ink/15 px-4 py-1.5 text-sm text-ink/75">
                            {i}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* ── Reach ─────────────────────────────────────────────── */}
      {reach.length ? (
        <section className="border-y border-line bg-paper">
          <div className="container-x grid md:grid-cols-12">
            <div className="flex items-center border-b border-line py-8 md:col-span-3 md:border-b-0 md:border-r md:py-10">
              <div>
                <Eyebrow>Reach</Eyebrow>
                <p className="mt-2 text-sm text-stone">{stats.length ? "Verified audience figures" : `Via ${instagramHandle(settings.social.property1313Instagram) ?? "Property1313"}`}</p>
              </div>
            </div>
            <dl className="grid grid-cols-3 md:col-span-9">
              {reach.slice(0, 3).map((s, i) => (
                <div key={s.id} className={i ? "border-l border-line px-4 py-8 md:px-10 md:py-10" : "px-4 py-8 md:px-10 md:py-10"} data-reveal style={{ ["--reveal-delay" as string]: i * 90 }}>
                  <dd className="font-display text-[2.6rem] leading-none tabular-nums md:text-[4.4rem]">{s.value.replace(/ views$/i, "")}</dd>
                  <dt className="eyebrow mt-3 !text-[0.6rem] text-stone">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      {/* ── On camera ─────────────────────────────────────────── */}
      {onCamera.length ? (
        <section className="theme-dark grain section-y overflow-hidden">
          <div className="container-x">
            <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
              <div>
                <Eyebrow dark>On camera</Eyebrow>
                <h2 className="mt-5 font-display text-display-lg">
                  {content.workHeading}
                  <span className="italic text-bronze-soft">.</span>
                </h2>
              </div>
              <ButtonLink href="/portfolio" variant="link-light" arrow>
                Full portfolio
              </ButtonLink>
            </div>
            <ReelGallery reels={onCamera.map(toReelItem)} />
          </div>
        </section>
      ) : null}

      {/* ── What Harjot presents ──────────────────────────────── */}
      {presents.length ? (
        <section className="section-y">
          <div className="container-x">
            <div className="mb-12 grid gap-8 md:mb-16 md:grid-cols-12 md:items-end">
              <div className="md:col-span-7" data-reveal>
                <Eyebrow>{content.categoriesHeading}</Eyebrow>
                <h2 className="mt-5 font-display text-display-lg">{content.presentsHeading}</h2>
              </div>
              <div className="md:col-span-5" data-reveal>
                <p className="text-xs uppercase tracking-[0.18em] text-bronze-ink">{content.styleHeading}</p>
                <p className="mt-3 font-display text-[1.6rem] italic leading-snug text-ink/80">{content.styleText}</p>
              </div>
            </div>
            <CategoryMosaic items={presents} posters={[...posters].reverse()} />
          </div>
        </section>
      ) : null}

      {/* ── How an appearance works ───────────────────────────── */}
      {content.approach?.length ? (
        <section className="section-y bg-mist">
          <div className="container-x">
            <Eyebrow>{content.approachHeading}</Eyebrow>
            <ol className="mt-12 grid gap-px overflow-hidden border border-ink/10 bg-ink/10 md:grid-cols-3">
              {content.approach.map((step, i) => (
                <li key={step.title} className="group relative bg-ivory p-8 transition-colors duration-500 hover:bg-ink hover:text-ivory md:p-12" data-reveal style={{ ["--reveal-delay" as string]: i * 100 }}>
                  <span className="font-display text-[6rem] leading-none text-transparent [-webkit-text-stroke:1px_rgba(140,107,66,0.55)] transition-colors group-hover:[-webkit-text-stroke:1px_rgba(201,176,138,0.8)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 font-display text-[2.2rem] leading-none">{step.title}</h3>
                  <p className="mt-4 max-w-xs leading-relaxed text-stone transition-colors group-hover:text-white/65">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* ── Selected collaborations ───────────────────────────── */}
      {selected.length ? (
        <section className="section-y">
          <div className="container-x">
            <div className="flex items-end justify-between gap-6">
              <div>
                <Eyebrow>Selected collaborations</Eyebrow>
                <h2 className="mt-5 font-display text-display-lg">Case studies</h2>
              </div>
              <ButtonLink href="/portfolio" variant="link" arrow>
                All work
              </ButtonLink>
            </div>
            <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {selected.map((p) => (
                <li key={p.id}>
                  <ProjectCard project={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ── Final CTA ─────────────────────────────────────────── */}
      <section className="theme-dark grain relative overflow-hidden py-24 md:py-36">
        <ReelWall posters={posters} columns={4} className="absolute inset-0 opacity-25" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_80%_at_50%_50%,rgba(17,17,17,0.95)_30%,rgba(17,17,17,0.6)_100%)]" />
        <div className="container-x relative text-center">
          <Eyebrow dark>Collaborate</Eyebrow>
          <h2 className="mx-auto mt-6 max-w-4xl font-display text-display-xl" data-reveal>
            {content.ctaHeading}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-white/60" data-reveal>
            {content.ctaText} {settings.legal.endorsementNotice}
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row" data-reveal>
            <ButtonLink href="/collaborate" variant="light" size="lg" arrow trackEvent="collaboration_cta" trackLabel="harjot-cta">
              Start collaboration
            </ButtonLink>
            <ButtonLink href="/commercial-kit" variant="outline-light" size="lg">
              Commercial kit
            </ButtonLink>
          </div>
          {settings.social.harjotInstagram ? (
            <TrackedAnchor href={settings.social.harjotInstagram} event="instagram_click" label="harjot-cta" className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm text-white/60 hover:text-white">
              <Instagram size={16} /> Follow Harjot
            </TrackedAnchor>
          ) : null}
        </div>
      </section>
    </>
  );
}
