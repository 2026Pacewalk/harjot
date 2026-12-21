import { HeroSection } from "@/components/sections/hero";
import {
  CommercialCtaSection,
  FinalCtaSection,
  FormatsSection,
  IndustriesSection,
  IntroSection,
  LocationsSection,
  ProcessSection,
} from "@/components/sections/collaboration";
import { FaqSection, faqJsonLd } from "@/components/sections/faq";
import { HarjotFeature, PacewalkSection, Property1313Feature } from "@/components/sections/profiles";
import { ImpactSection, LogoStrip, TestimonialsSection } from "@/components/sections/proof";
import { FeaturedProjectsSection, ReelsSection, ShowreelSection } from "@/components/sections/showcase";
import { JsonLd } from "@/components/site/json-ld";
import {
  getBrands,
  getContents,
  getFaqs,
  getFeaturedProjects,
  getFeaturedReels,
  getIndustries,
  getPackages,
  getProfile,
  getResults,
  getSettings,
  getShowreel,
  getStatistics,
  getTestimonials,
} from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { asStringArray, siteUrl, whatsappHref } from "@/lib/utils";
import { getCategoryLinks, getPosters } from "@/lib/visuals";

export function generateMetadata() {
  return pageMetadata({ path: "/" });
}

export default async function HomePage() {
  const [settings, c, harjot, p1313, pacewalk, harjotStats, p1313Stats, projects, showreel, reels, industries, packages, faqs, testimonials, brands, results] =
    await Promise.all([
      getSettings(),
      getContents(
        "home.hero",
        "home.intro",
        "home.showreel",
        "home.harjot",
        "home.projects",
        "home.reels",
        "home.property1313",
        "home.industries",
        "home.formats",
        "home.process",
        "home.capabilities",
        "home.commercialCta",
        "home.impact",
        "home.brands",
        "home.testimonials",
        "home.pacewalk",
        "home.locations",
        "home.faq",
        "home.finalCta",
        "formats",
      ),
      getProfile("harjot"),
      getProfile("property1313"),
      getProfile("pacewalk"),
      getStatistics("harjot"),
      getStatistics("property1313"),
      getFeaturedProjects(6),
      getShowreel(),
      getFeaturedReels(12),
      getIndustries(),
      getPackages(),
      getFaqs(),
      getTestimonials(),
      getBrands(),
      getResults(),
    ]);

  const [posters, p1313Categories] = await Promise.all([getPosters(16), getCategoryLinks(asStringArray(p1313?.categories))]);
  const wa = whatsappHref(settings.contact.whatsappNumber, settings.contact.whatsappMessage);
  const showSample = settings.display.showPlaceholders;
  const formats = c.formats.items;

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: settings.general.siteName,
            url: siteUrl("/"),
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "PACEWALK",
            url: settings.social.pacewalkUrl,
            description: "Strategy, production and collaboration management for Property1313 × Harjot Singh Bains collaborations.",
            ...(settings.contact.email ? { email: settings.contact.email } : {}),
          },
          faqJsonLd(faqs),
        ]}
      />

      {/* Rhythm alternates dark and light sections; each concept appears once. */}
      <HeroSection content={c["home.hero"]} fallbackPoster={showreel?.posterUrl} availabilityNote={settings.general.availabilityNote} posters={posters} />
      <IntroSection content={c["home.intro"]} posters={posters} index="02" />
      <ShowreelSection video={showreel} content={c["home.showreel"]} index="02·" />
      <HarjotFeature
        profile={harjot}
        stats={harjotStats}
        content={c["home.harjot"]}
        showSample={showSample}
        instagramUrl={settings.social.harjotInstagram || settings.social.property1313Instagram}
        posters={posters}
        index="03"
      />
      <FeaturedProjectsSection projects={projects} content={c["home.projects"]} index="04" />
      <ReelsSection reels={reels} content={c["home.reels"]} index="05" />
      <Property1313Feature
        profile={p1313}
        stats={p1313Stats}
        content={c["home.property1313"]}
        showSample={showSample}
        instagramUrl={settings.social.property1313Instagram}
        categoryLinks={p1313Categories}
        posters={posters}
        index="06"
      />
      <IndustriesSection industries={industries} content={c["home.industries"]} posters={posters} index="07" />
      <FormatsSection formats={formats} content={c["home.formats"]} posters={posters} index="08" />
      <ProcessSection content={c["home.process"]} capabilities={asStringArray(c["home.capabilities"].items)} index="09" />
      <PacewalkSection profile={pacewalk} content={c["home.pacewalk"]} pacewalkUrl={settings.social.pacewalkUrl} index="10" />
      <CommercialCtaSection
        content={c["home.commercialCta"]}
        packages={packages}
        gateEnabled={settings.mediaKit.gateEnabled}
        mediaKitEnabled={settings.mediaKit.enabled}
        disclaimer={settings.legal.commercialDisclaimer}
        posters={posters}
        index="11"
      />
      <ImpactSection results={results} content={c["home.impact"]} />
      <LogoStrip brands={brands} content={c["home.brands"]} />
      <TestimonialsSection testimonials={testimonials} content={c["home.testimonials"]} />
      <LocationsSection content={c["home.locations"]} travelDisclaimer={settings.legal.travelDisclaimer} index="12" />
      <FaqSection faqs={faqs} content={c["home.faq"]} whatsappHref={wa} index="13" />
      <FinalCtaSection content={c["home.finalCta"]} whatsappHref={wa} posters={posters} />
    </>
  );
}
