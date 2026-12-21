import { ProcessSection } from "@/components/sections/collaboration";
import { CtaBand, PageHero } from "@/components/sections/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { CapabilityShowcase } from "@/components/visual/capability-showcase";
import { getPosters } from "@/lib/visuals";
import { getContent, getContents, getProfile, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { asStringArray } from "@/lib/utils";

export async function generateMetadata() {
  const c = await getContent("page.pacewalk");
  return pageMetadata({ path: "/pacewalk", title: "Strategy & Production by PACEWALK", description: c.intro });
}

export default async function PacewalkPage() {
  const [settings, c, profile, posters] = await Promise.all([
    getSettings(),
    getContents("page.pacewalk", "home.process", "home.capabilities"),
    getProfile("pacewalk"),
    getPosters(16),
  ]);
  const content = c["page.pacewalk"];
  const capabilities = asStringArray(profile?.capabilities);

  return (
    <>
      <PageHero label={content.label} heading={content.heading} intro={content.intro} dark>
        <ButtonLink href={settings.social.pacewalkUrl} variant="light" size="lg" arrow="up-right" trackEvent="pacewalk_click" trackLabel="pacewalk-hero">
          {content.ctaText}
        </ButtonLink>
      </PageHero>

      <section className="section-y">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <p className="eyebrow text-bronze-ink md:col-span-4">One accountable team</p>
          <p className="font-display text-[1.7rem] leading-[1.35] text-ink/85 md:col-span-8 md:text-[2.1rem]" data-reveal>
            {content.body}
          </p>
        </div>
      </section>

      {capabilities.length ? (
        <section className="theme-dark grain section-y relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute -right-40 top-20 size-[40rem] rounded-full bg-bronze/10 blur-[140px]" />
          <div className="container-x relative">
            <div className="mb-14 grid gap-8 md:mb-20 md:grid-cols-12 md:items-end">
              <div className="md:col-span-7">
                <p className="eyebrow flex items-center gap-4 text-bronze-soft">
                  <span className="hairline w-10" aria-hidden />
                  {content.capabilitiesHeading}
                </p>
                <h2 className="mt-6 font-display text-display-xl">
                  Every craft.
                  <br />
                  <span className="italic text-bronze-soft">One crew.</span>
                </h2>
              </div>
              <p className="max-w-md text-lg leading-relaxed text-white/60 md:col-span-5 md:justify-self-end">
                {capabilities.length} disciplines working as a single pipeline — so strategy, story, shoot and distribution never lose the thread.
              </p>
            </div>
            <CapabilityShowcase capabilities={capabilities} posters={posters} />
          </div>
        </section>
      ) : null}

      <ProcessSection content={c["home.process"]} index="03" />

      <CtaBand heading={"Plan your campaign\nwith PACEWALK."} text={settings.general.productionCredit}>
        <ButtonLink href="/collaborate" variant="light" size="lg" arrow trackEvent="collaboration_cta" trackLabel="pacewalk-cta">
          Start collaboration
        </ButtonLink>
        <ButtonLink href={settings.social.pacewalkUrl} variant="outline-light" size="lg" arrow="up-right" trackEvent="pacewalk_click" trackLabel="pacewalk-cta">
          pacewalk.com
        </ButtonLink>
      </CtaBand>
    </>
  );
}
