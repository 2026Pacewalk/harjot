import Link from "next/link";
import type { Settings } from "@/lib/settings-schema";
import { TrackedAnchor } from "../ui/tracked-anchor";
import { Instagram, LinkedIn, Mail, WhatsApp, XLogo, YouTube } from "../ui/icons";
import { Logo } from "./logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/portfolio", label: "Portfolio" },
      { href: "/harjot-singh-bains", label: "Harjot" },
      { href: "/property1313", label: "Property1313" },
      { href: "/pacewalk", label: "PACEWALK" },
    ],
  },
  {
    title: "Collaborate",
    links: [
      { href: "/collaborations", label: "Collaborations" },
      { href: "/commercial-kit", label: "Commercial Kit" },
      { href: "/agency-partners", label: "Agency Partners" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/disclaimer", label: "Disclaimer" },
    ],
  },
];

export function Footer({ settings, whatsappHref }: { settings: Settings; whatsappHref: string | null }) {
  const { social, contact, legal } = settings;
  const socials = [
    { href: social.property1313Instagram, label: "Property1313 on Instagram", icon: Instagram },
    { href: social.harjotInstagram, label: "Harjot Singh Bains on Instagram", icon: Instagram },
    { href: social.property1313Youtube || social.harjotYoutube, label: "YouTube", icon: YouTube },
    { href: social.harjotX, label: "X", icon: XLogo },
    { href: social.pacewalkLinkedin, label: "PACEWALK on LinkedIn", icon: LinkedIn },
  ].filter((s) => s.href);

  return (
    <footer className="theme-dark grain border-t border-line-dark pb-28 pt-16 md:pb-12 md:pt-24">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo onDark />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/55">
              Premium brand collaborations, cinematic project films and presenter-led storytelling.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-2">
              {whatsappHref ? (
                <TrackedAnchor
                  href={whatsappHref}
                  event="whatsapp_click"
                  label="footer"
                  className="inline-flex size-11 items-center justify-center border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-ivory"
                  aria-label="WhatsApp"
                >
                  <WhatsApp size={18} />
                </TrackedAnchor>
              ) : null}
              {contact.email ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex size-11 items-center justify-center border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-ivory"
                  aria-label="Email"
                >
                  <Mail size={18} />
                </a>
              ) : null}
              {socials.map(({ href, label, icon: Icon }) => (
                <TrackedAnchor
                  key={label}
                  href={href}
                  event="instagram_click"
                  label={label}
                  className="inline-flex size-11 items-center justify-center border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-ivory"
                  aria-label={label}
                >
                  <Icon size={18} />
                </TrackedAnchor>
              ))}
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="eyebrow text-bronze-soft">{col.title}</p>
                <ul className="mt-5 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-[0.95rem] text-white/70 transition-colors hover:text-ivory">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-16 border-t border-white/10 pt-8">
          <p className="max-w-3xl text-xs leading-relaxed text-white/40">
            {legal.collaborationDisclaimer} {legal.endorsementNotice}
          </p>
          <div className="mt-6 flex flex-col gap-3 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Property1313 × Harjot Singh Bains</p>
            <p>
              Collaboration Strategy &amp; Production by{" "}
              <TrackedAnchor href={social.pacewalkUrl} event="pacewalk_click" label="footer" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-ivory">
                PACEWALK
              </TrackedAnchor>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
