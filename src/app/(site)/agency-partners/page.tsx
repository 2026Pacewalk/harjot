import { CommercialRequestButton } from "@/components/forms/commercial-request";
import { ProcessSection } from "@/components/sections/collaboration";
import { CtaBand, PageHero } from "@/components/sections/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/typography";
import { getContent, getContents, getPackages, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { asStringArray } from "@/lib/utils";

export async function generateMetadata() {
  const c = await getContent("page.agency");
  return pageMetadata({ path: "/agency-partners", title: "Agency Partners", description: c.intro });
}

export default async function AgencyPartnersPage() {
  const [settings, c, packages] = await Promise.all([getSettings(), getContents("page.agency", "home.process"), getPackages()]);
  const page = c["page.agency"];
  const offerings = asStringArray(page.offerings);

  return (
    <>
      <PageHero label={page.label} heading={page.heading} intro={page.intro} dark>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/collaborate?type=custom" variant="light" size="lg" arrow trackEvent="collaboration_cta" trackLabel="agency-hero">
            {page.cta}
          </ButtonLink>
          <CommercialRequestButton packages={packages.map((p) => ({ slug: p.slug, title: p.title }))} variant="outline-light" label="Request commercials" />
        </div>
      </PageHero>

      <section className="section-y">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Eyebrow>What we offer agencies</Eyebrow>
          </div>
          <ul className="border-t border-line md:col-span-8">
            {offerings.map((o, i) => (
              <li key={o} className="flex items-baseline gap-6 border-b border-line py-6" data-reveal style={{ ["--reveal-delay" as string]: i * 60 }}>
                <span className="eyebrow tabular-nums text-bronze-ink">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[1.7rem] leading-tight md:text-[2.1rem]">{o}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y bg-paper">
        <div className="container-x">
          <Eyebrow>How it works</Eyebrow>
          <ol className="mt-10 grid gap-px border border-line bg-line md:grid-cols-4">
            {page.steps.map((s, i) => (
              <li key={s.title} className="bg-paper p-6 md:p-8">
                <span className="font-display text-[2.6rem] italic leading-none text-bronze">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="eyebrow mt-4 !text-[0.74rem]">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ProcessSection content={c["home.process"]} index="03" />

      <CtaBand heading={page.cta} text={settings.legal.collaborationDisclaimer} dark={false}>
        <ButtonLink href="/collaborate?type=custom" size="lg" arrow trackEvent="collaboration_cta" trackLabel="agency-cta">
          {page.cta}
        </ButtonLink>
        <ButtonLink href="/contact" variant="outline" size="lg">
          Contact the team
        </ButtonLink>
      </CtaBand>
    </>
  );
}
