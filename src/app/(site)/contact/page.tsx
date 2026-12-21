import Link from "next/link";
import type { ReactNode } from "react";
import { PageHero } from "@/components/sections/page-hero";
import { AvailabilityNote } from "@/components/sections/profiles";
import { TrackedAnchor } from "@/components/ui/tracked-anchor";
import { ArrowRight, ArrowUpRight, Instagram, Mail, Phone, WhatsApp } from "@/components/ui/icons";
import { getContent, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/utils";

export async function generateMetadata() {
  const c = await getContent("page.contact");
  return pageMetadata({ path: "/contact", title: "Contact", description: `${c.intro} ${c.managedBy}` });
}

export default async function ContactPage() {
  const [settings, content] = await Promise.all([getSettings(), getContent("page.contact")]);
  const { contact, social } = settings;
  const wa = whatsappHref(contact.whatsappNumber, contact.whatsappMessage);

  return (
    <>
      <PageHero label="Contact" heading={content.heading} intro={content.intro} aside={<AvailabilityNote settings={settings} />} />

      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <ul className="grid gap-px border border-line bg-line md:grid-cols-2">
            <li className="bg-paper">
              <Option href="/collaborate" icon={<ArrowRight />} title="Collaboration form" text="The fastest way to share a complete brief." internal />
            </li>
            <li className="bg-paper">
              <Option href="/commercial-kit#request" icon={<ArrowRight />} title="Request commercials" text="A short form for commercial rates." internal />
            </li>
            {wa ? (
              <li className="bg-paper">
                <TrackedAnchor href={wa} event="whatsapp_click" label="contact" className="group flex h-full min-h-44 flex-col justify-between gap-6 p-7 transition-colors hover:bg-ivory md:p-10">
                  <OptionBody icon={<WhatsApp />} title="WhatsApp" text="Discuss your collaboration directly with PACEWALK." />
                </TrackedAnchor>
              </li>
            ) : null}
            {contact.email ? (
              <li className="bg-paper">
                <Option href={`mailto:${contact.email}`} icon={<Mail />} title="Email" text={contact.email} />
              </li>
            ) : null}
            {contact.phone ? (
              <li className="bg-paper">
                <Option href={`tel:${contact.phone.replace(/\s/g, "")}`} icon={<Phone />} title="Phone" text={contact.phone} />
              </li>
            ) : null}
            {social.property1313Instagram || social.harjotInstagram ? (
              <li className="bg-paper">
                <TrackedAnchor
                  href={social.property1313Instagram || social.harjotInstagram}
                  event="instagram_click"
                  label="contact"
                  className="group flex h-full min-h-44 flex-col justify-between gap-6 p-7 transition-colors hover:bg-ivory md:p-10"
                >
                  <OptionBody icon={<Instagram />} title="Instagram" text="Follow the latest collaborations." external />
                </TrackedAnchor>
              </li>
            ) : null}
          </ul>

          <div className="mt-14 grid gap-10 border-t border-line pt-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="eyebrow text-bronze-ink">Collaboration management</p>
              <p className="mt-4 font-display text-[2rem] leading-tight">{content.managedBy}</p>
              <TrackedAnchor href={social.pacewalkUrl} event="pacewalk_click" label="contact" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">
                pacewalk.com <ArrowUpRight size={14} />
              </TrackedAnchor>
            </div>
            {contact.officeAddress || contact.officeHours ? (
              <div className="md:col-span-7">
                <p className="eyebrow text-stone">{contact.officeName}</p>
                {contact.officeAddress ? <p className="mt-4 whitespace-pre-line leading-relaxed">{contact.officeAddress}</p> : null}
                {contact.officeHours ? <p className="mt-3 text-sm text-stone">{contact.officeHours}</p> : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}

function Option({ href, icon, title, text, internal }: { href: string; icon: ReactNode; title: string; text: string; internal?: boolean }) {
  const className = "group flex h-full min-h-44 flex-col justify-between gap-6 p-7 transition-colors hover:bg-ivory md:p-10";
  return internal ? (
    <Link href={href} className={className}>
      <OptionBody icon={icon} title={title} text={text} />
    </Link>
  ) : (
    <a href={href} className={className}>
      <OptionBody icon={icon} title={title} text={text} />
    </a>
  );
}

function OptionBody({ icon, title, text, external }: { icon: ReactNode; title: string; text: string; external?: boolean }) {
  return (
    <>
      <span className="flex items-center justify-between text-bronze">
        {icon}
        {external ? <ArrowUpRight size={18} className="text-ink/40 transition-colors group-hover:text-ink" /> : null}
      </span>
      <span>
        <span className="block font-display text-[2.2rem] leading-none">{title}</span>
        <span className="mt-2 block break-words text-stone">{text}</span>
      </span>
    </>
  );
}
