import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProjectCard } from "@/components/portfolio/project-card";
import { FormatsSection, ProcessSection } from "@/components/sections/collaboration";
import { CtaBand, PageHero } from "@/components/sections/page-hero";
import { AvailabilityNote } from "@/components/sections/profiles";
import { ButtonLink } from "@/components/ui/button";
import { Check } from "@/components/ui/icons";
import { Eyebrow } from "@/components/ui/typography";
import { ReelGallery } from "@/components/video/reel-gallery";
import { toReelItem } from "@/components/video/types";
import { getContents, getLandingPage, getLandingPages, getPortfolio, getReelsByCategories, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { asStringArray } from "@/lib/utils";

export async function generateStaticParams() {
  const pages = await getLandingPages();
  return pages.map((p) => ({ audience: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collaborate/[audience]">): Promise<Metadata> {
  const { audience } = await params;
  const page = await getLandingPage(audience);
  if (!page) return { title: "Not found" };
  return pageMetadata({
    path: `/collaborate/${page.slug}`,
    title: page.seoTitle || `Collaborations for ${page.audience}`,
    description: page.seoDescription || page.intro,
  });
}

/** Outreach landing page, e.g. /collaborate/architects?utm_source=instagram&utm_campaign=architect_outreach */
export default async function AudienceLandingPage({ params }: PageProps<"/collaborate/[audience]">) {
  const { audience } = await params;
  const page = await getLandingPage(audience);
  if (!page) notFound();

  const categorySlugs = asStringArray(page.categorySlugs);
  const [settings, c, reels, portfolio] = await Promise.all([getSettings(), getContents("formats", "home.process"), getReelsByCategories(categorySlugs, 8), getPortfolio()]);
  const projects = portfolio.filter((p) => !categorySlugs.length || p.categories.some((cat) => categorySlugs.includes(cat.slug))).slice(0, 3);
  const benefits = asStringArray(page.benefits);
  const cta = page.ctaLabel || "Start collaboration";

  return (
    <>
      <PageHero label={`For ${page.audience}`} heading={page.headline} intro={page.intro} aside={<AvailabilityNote settings={settings} />}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/collaborate" size="lg" arrow trackEvent="collaboration_cta" trackLabel={`landing:${page.slug}`}>
            {cta}
          </ButtonLink>
          <ButtonLink href="#work" variant="outline" size="lg">
            Watch examples
          </ButtonLink>
        </div>
      </PageHero>

      {benefits.length ? (
        <section className="pb-20 md:pb-28">
          <ul className="container-x grid gap-px border-y border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-3 bg-ivory py-6 pr-6 sm:px-6">
                <Check size={18} className="mt-1 shrink-0 text-bronze" />
                <span className="leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {reels.length ? (
        <section className="theme-dark grain section-y overflow-hidden" id="work">
          <div className="container-x">
            <Eyebrow dark>Relevant work</Eyebrow>
            <h2 className="mt-4 font-display text-display-lg">Made for {page.audience.toLowerCase()}</h2>
            <div className="mt-12">
              <ReelGallery reels={reels.map(toReelItem)} />
            </div>
          </div>
        </section>
      ) : null}

      {projects.length ? (
        <section className="section-y">
          <div className="container-x">
            <h2 className="font-display text-display-md">Case studies</h2>
            <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <li key={p.id}>
                  <ProjectCard project={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <FormatsSection formats={c.formats.items} content={{ label: "Formats", heading: "Choose a format" }} index="03" showCta={false} />
      <ProcessSection content={c["home.process"]} index="04" />

      <CtaBand heading={page.headline} text={settings.legal.collaborationDisclaimer}>
        <ButtonLink href="/collaborate" variant="light" size="lg" arrow trackEvent="collaboration_cta" trackLabel={`landing-cta:${page.slug}`}>
          {cta}
        </ButtonLink>
        <ButtonLink href="/commercial-kit#request" variant="outline-light" size="lg">
          Request commercials
        </ButtonLink>
      </CtaBand>
    </>
  );
}
