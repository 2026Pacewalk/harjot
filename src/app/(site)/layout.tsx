import { Suspense, type ReactNode } from "react";
import { AnalyticsScripts } from "@/components/site/analytics-scripts";
import { ClientBoot } from "@/components/site/client-boot";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { StickyCta } from "@/components/site/sticky-cta";
import { getSettings } from "@/lib/data";
import { whatsappHref } from "@/lib/utils";
import { getPosters } from "@/lib/visuals";

// Public pages are statically rendered and refreshed hourly; admin saves revalidate immediately.
export const revalidate = 3600;

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, posters] = await Promise.all([getSettings(), getPosters(9)]);
  const wa = whatsappHref(settings.contact.whatsappNumber, settings.contact.whatsappMessage);

  return (
    <>
      <Header
        whatsappHref={wa}
        instagramUrl={settings.social.property1313Instagram || settings.social.harjotInstagram}
        credit={settings.general.productionCredit}
        email={settings.contact.email}
        phone={settings.contact.phone}
        availability={{ status: settings.general.availability, note: settings.general.availabilityNote }}
        posters={posters}
      />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer settings={settings} whatsappHref={wa} />
      <StickyCta whatsappHref={wa} />
      <Suspense fallback={null}>
        <ClientBoot />
      </Suspense>
      <AnalyticsScripts {...settings.analytics} />
    </>
  );
}
