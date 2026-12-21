import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Check, WhatsApp } from "@/components/ui/icons";
import { getContent, getSettings } from "@/lib/data";
import { normalizePhone } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false, follow: false },
};

const CODE_PATTERN = /^P13-\d{6}-[2-9A-HJ-NP-Z]{4}$/;

export default async function ThankYouPage({ searchParams }: PageProps<"/thank-you">) {
  const sp = await searchParams;
  const rawId = typeof sp.id === "string" ? sp.id : "";
  const code = CODE_PATTERN.test(rawId) ? rawId : null;
  const [settings, content] = await Promise.all([getSettings(), getContent("page.thankYou")]);

  const number = normalizePhone(settings.contact.whatsappNumber);
  const waText = `Hello PACEWALK,\n\nI just submitted a collaboration request${code ? ` (Enquiry ID: ${code})` : ""} for a Property1313 × Harjot Singh Bains collaboration.`;
  const wa = number ? `https://wa.me/${number}?text=${encodeURIComponent(waText)}` : null;

  return (
    <section className="theme-dark grain flex min-h-[100svh] items-center pb-20 pt-32">
      <div className="container-x">
        <div className="hero-rise max-w-4xl">
          <span className="inline-flex size-14 items-center justify-center rounded-full border border-bronze-soft/60 text-bronze-soft">
            <Check size={26} />
          </span>
          <h1 className="mt-8 font-display text-display-2xl">{content.heading}</h1>
          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-white/75">{content.text}</p>
          {code ? (
            <div className="mt-10 inline-flex flex-col border border-white/15 px-6 py-4">
              <span className="eyebrow !text-[0.62rem] text-white/50">Your enquiry ID</span>
              <span className="mt-1 font-display text-3xl tracking-wide tabular-nums">{code}</span>
            </div>
          ) : null}
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            {wa ? (
              <ButtonLink href={wa} variant="light" size="lg" trackEvent="whatsapp_click" trackLabel="thank-you">
                <span className="inline-flex items-center gap-3">
                  <WhatsApp size={18} /> WhatsApp PACEWALK
                </span>
              </ButtonLink>
            ) : null}
            <ButtonLink href="/portfolio" variant={wa ? "outline-light" : "light"} size="lg" arrow>
              View portfolio
            </ButtonLink>
          </div>
          <p className="mt-12 max-w-xl text-xs leading-relaxed text-white/40">{settings.legal.collaborationDisclaimer}</p>
        </div>
      </div>
    </section>
  );
}
