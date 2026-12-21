import {
  CommercialCtaSection,
  FinalCtaSection,
  FormatsSection,
  IndustriesSection,
  LocationsSection,
  ProcessSection,
} from "@/components/sections/collaboration";
import { FaqSection, faqJsonLd } from "@/components/sections/faq";
import { PageHero } from "@/components/sections/page-hero";
import { AvailabilityNote } from "@/components/sections/profiles";
import { JsonLd } from "@/components/site/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/typography";
import { CAMPAIGN_SCOPES } from "@/lib/constants";
import { getContent, getContents, getFaqs, getIndustries, getPackages, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { asStringArray, whatsappHref } from "@/lib/utils";
import { getPosters } from "@/lib/visuals";

export async function generateMetadata() {
  const c = await getContent("page.collaborations");
  return pageMetadata({ path: "/collaborations", title: "Premium Brand Collaborations", description: c.intro });
}

export default async function CollaborationsPage() {
  const [settings, c, industries, packages, faqs] = await Promise.all([
    getSettings(),
    getContents("page.collaborations", "formats", "home.formats", "home.industries", "home.process", "home.capabilities", "home.locations", "home.commercialCta", "home.faq", "home.finalCta"),
    getIndustries(),
    getPackages(),
    getFaqs(),
  ]);
  const page = c["page.collaborations"];
  const posters = await getPosters(12);

  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHero label={page.label} heading={page.heading} intro={page.intro} aside={<AvailabilityNote settings={settings} className="md:justify-end" />}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/collaborate" size="lg" arrow trackEvent="collaboration_cta" trackLabel="collaborations-hero">
            Start collaboration
          </ButtonLink>
          <ButtonLink href="/commercial-kit" variant="outline" size="lg">
            Commercial kit
          </ButtonLink>
        </div>
      </PageHero>

      <FormatsSection formats={c.formats.items} content={{ label: "Formats", heading: "Collaboration formats", text: c["home.formats"]?.text }} posters={posters} index="01" showCta={false} />

      <section className="section-y">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Eyebrow>{page.scopesHeading}</Eyebrow>
            <h2 className="mt-4 font-display text-display-lg">{page.scopesText}</h2>
          </div>
          <ol className="grid self-start border-l border-t border-line sm:grid-cols-2 md:col-span-7">
            {CAMPAIGN_SCOPES.map((s, i) => (
              <li key={s.value} className="flex items-baseline gap-4 border-b border-r border-line bg-paper px-6 py-6">
                <span className="eyebrow tabular-nums text-bronze-ink">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[1.7rem] leading-none">{s.label}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <IndustriesSection industries={industries} content={c["home.industries"]} posters={posters} index="03" />
      <ProcessSection content={c["home.process"]} capabilities={asStringArray(c["home.capabilities"].items)} index="04" />
      <LocationsSection content={c["home.locations"]} travelDisclaimer={settings.legal.travelDisclaimer} index="05" />
      <CommercialCtaSection
        content={c["home.commercialCta"]}
        packages={packages}
        gateEnabled={settings.mediaKit.gateEnabled}
        mediaKitEnabled={settings.mediaKit.enabled}
        disclaimer={settings.legal.commercialDisclaimer}
        posters={posters}
        index="06"
      />
      <FaqSection faqs={faqs} content={c["home.faq"]} whatsappHref={whatsappHref(settings.contact.whatsappNumber, settings.contact.whatsappMessage)} index="07" />
      <FinalCtaSection content={c["home.finalCta"]} whatsappHref={whatsappHref(settings.contact.whatsappNumber, settings.contact.whatsappMessage)} posters={posters} />
    </>
  );
}
