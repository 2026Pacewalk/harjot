"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { MAIN_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Poster } from "@/lib/visuals";
import { ButtonLink } from "../ui/button";
import { ArrowUpRight, Instagram, Mail, Phone, WhatsApp } from "../ui/icons";
import { ReelWall } from "../visual/reel-wall";
import { Logo } from "./logo";

type HeaderProps = {
  whatsappHref: string | null;
  instagramUrl?: string;
  credit: string;
  email?: string;
  phone?: string;
  availability?: { status: string; note: string };
  posters?: Poster[];
};

const OVERLAY_ROUTES = ["/"];

const DESCRIPTIONS: Record<string, string> = {
  "/": "The collaboration at a glance",
  "/portfolio": "Selected work & case studies",
  "/harjot-singh-bains": "The presenter",
  "/property1313": "The platform",
  "/collaborations": "Formats & process",
  "/commercial-kit": "Packages, rights & media kit",
  "/pacewalk": "Strategy & production",
  "/contact": "Talk to the team",
};

const AVAILABILITY_LABEL: Record<string, { label: string; dot: string }> = {
  available: { label: "Accepting collaborations", dot: "bg-emerald-400" },
  limited: { label: "Limited availability", dot: "bg-amber-400" },
  not_accepting: { label: "Not accepting new collaborations", dot: "bg-red-400" },
};

const REVEAL_ORIGIN = "calc(100% - 2.6rem) 2.1rem";

export function Header({ whatsappHref, instagramUrl, credit, email, phone, availability, posters = [] }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const overlay = OVERLAY_ROUTES.includes(pathname) && !scrolled;
  const onDark = overlay || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu after navigation (state adjusted during render, not in an effect).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>("nav a")?.focus({ preventScroll: true }), 450);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      // Keep keyboard focus inside the open menu.
      if (e.key === "Tab" && panelRef.current) {
        const focusable = [toggleRef.current, ...panelRef.current.querySelectorAll<HTMLElement>("a, button")].filter(Boolean) as HTMLElement[];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const stagger = (i: number) => ({ transitionDelay: open ? `${160 + i * 55}ms` : "0ms" });
  const itemMotion = cn("transition-all duration-700 ease-[var(--ease-editorial)]", open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0");

  const quick: { href: string; label: string; icon: ReactNode; onClick?: () => void }[] = [
    ...(whatsappHref ? [{ href: whatsappHref, label: "WhatsApp", icon: <WhatsApp size={20} />, onClick: () => track("whatsapp_click", { label: "mobile-menu" }) }] : []),
    ...(phone ? [{ href: `tel:${phone.replace(/[^\d+]/g, "")}`, label: "Call", icon: <Phone size={20} /> }] : []),
    ...(email ? [{ href: `mailto:${email}`, label: "Email", icon: <Mail size={20} /> }] : []),
    ...(instagramUrl ? [{ href: instagramUrl, label: "Instagram", icon: <Instagram size={20} />, onClick: () => track("instagram_click", { label: "mobile-menu" }) }] : []),
  ];
  const avail = availability ? AVAILABILITY_LABEL[availability.status] : null;
  const feature = posters[0];
  const navItems = [{ href: "/", label: "Home" }, ...MAIN_NAV];

  return (
    <>
      <a href="#main" className="sr-only z-[70] bg-ink px-4 py-3 text-sm text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,color] duration-500",
          open ? "border-b border-transparent bg-transparent" : overlay ? "border-b border-transparent bg-transparent" : "border-b border-line bg-ivory/92 backdrop-blur-md",
        )}
      >
        <div className="container-x flex h-[4.25rem] items-center justify-between gap-6 md:h-20">
          <Logo onDark={onDark} />

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-7">
              {MAIN_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "relative py-2 text-[0.8rem] font-medium tracking-wide transition-colors",
                      overlay ? "text-white/80 hover:text-white" : "text-ink/70 hover:text-ink",
                      "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-500 hover:after:scale-x-100",
                      isActive(item.href) && (overlay ? "text-white after:scale-x-100" : "text-ink after:scale-x-100"),
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <ButtonLink
              href="/collaborate"
              variant={onDark ? "light" : "primary"}
              size="sm"
              className={cn("max-sm:hidden transition-opacity", open && "xl:opacity-100 max-xl:pointer-events-none max-xl:opacity-0")}
              trackEvent="collaboration_cta"
              trackLabel="header"
            >
              Collaborate
            </ButtonLink>
            <button
              ref={toggleRef}
              type="button"
              className={cn("relative inline-flex size-11 items-center justify-center rounded-full transition-colors xl:hidden", onDark ? "text-ivory" : "text-ink", open && "bg-white/10")}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <span aria-hidden className={cn("absolute h-[1.5px] w-6 bg-current transition-transform duration-500 ease-[var(--ease-editorial)]", open ? "rotate-45" : "-translate-y-[4px]")} />
              <span aria-hidden className={cn("absolute h-[1.5px] bg-current transition-all duration-500 ease-[var(--ease-editorial)]", open ? "w-6 -rotate-45" : "w-4 translate-x-1 translate-y-[4px]")} />
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile / tablet menu ──────────────────────────────── */}
      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        className={cn("theme-dark grain fixed inset-0 z-40 overflow-hidden transition-[clip-path] duration-[900ms] ease-[var(--ease-editorial)] xl:hidden", !open && "pointer-events-none")}
        style={{ clipPath: open ? `circle(150% at ${REVEAL_ORIGIN})` : `circle(0% at ${REVEAL_ORIGIN})` }}
      >
        {posters.length >= 3 ? (
          <div aria-hidden className="absolute inset-0 opacity-[0.13]">
            <ReelWall posters={posters} columns={3} className="absolute inset-0" />
          </div>
        ) : null}
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_70%_at_100%_0%,rgba(201,176,138,0.16)_0%,transparent_55%),linear-gradient(to_bottom,rgba(17,17,17,0.55),#111_70%)]" />

        <div className="absolute inset-x-0 bottom-0 top-[4.25rem] overflow-y-auto overscroll-contain [mask-image:linear-gradient(to_bottom,transparent,black_1.25rem)] md:top-20">
          <div className="container-x flex min-h-full flex-col pb-[max(2rem,env(safe-area-inset-bottom))] pt-6">
            <div className={cn("flex items-center justify-between gap-4", itemMotion)} style={stagger(0)}>
              {avail ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[0.7rem] text-white/80 backdrop-blur">
                  <span className="relative flex size-2">
                    <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", avail.dot)} />
                    <span className={cn("relative inline-flex size-2 rounded-full", avail.dot)} />
                  </span>
                  {avail.label}
                </span>
              ) : (
                <span />
              )}
              <span className="eyebrow !text-[0.6rem] text-white/40">Menu · {String(navItems.length).padStart(2, "0")}</span>
            </div>

            <nav aria-label="Mobile" className="mt-6">
              <ul>
                {navItems.map((item, i) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href} className={cn("border-b border-white/10", itemMotion)} style={stagger(i + 1)}>
                      <Link href={item.href} aria-current={active ? "page" : undefined} className="group flex items-center gap-4 py-3.5 outline-none sm:py-4">
                        <span className={cn("w-6 shrink-0 text-[0.65rem] tabular-nums transition-colors", active ? "text-bronze-soft" : "text-white/30")}>{String(i + 1).padStart(2, "0")}</span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              "block font-display text-[2.15rem] leading-none tracking-[-0.01em] transition-all duration-500 group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5 sm:text-[2.6rem]",
                              active ? "italic text-bronze-soft" : "text-ivory",
                            )}
                          >
                            {item.label}
                            {active ? <span className="ml-2 inline-block size-1.5 -translate-y-3 rounded-full bg-bronze-soft align-middle" aria-hidden /> : null}
                          </span>
                          <span className="mt-1.5 block truncate text-[0.72rem] text-white/45">{DESCRIPTIONS[item.href]}</span>
                        </span>
                        <span
                          aria-hidden
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                            active ? "border-bronze-soft/60 text-bronze-soft" : "border-white/15 text-white/50 group-hover:border-white/50 group-hover:bg-white group-hover:text-ink",
                          )}
                        >
                          <ArrowUpRight size={15} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {quick.length ? (
              <ul className={cn("mt-7 grid gap-2", itemMotion)} style={{ ...stagger(navItems.length + 1), gridTemplateColumns: `repeat(${quick.length}, minmax(0, 1fr))` }} aria-label="Quick contact">
                {quick.map((q) => (
                  <li key={q.label}>
                    <a
                      href={q.href}
                      onClick={q.onClick}
                      {...(q.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="flex min-h-[4.5rem] flex-col items-center justify-center gap-1.5 border border-white/12 bg-white/[0.04] text-white/85 backdrop-blur transition-colors hover:border-bronze-soft/60 hover:bg-bronze-soft/10"
                    >
                      {q.icon}
                      <span className="text-[0.62rem] font-semibold uppercase tracking-[0.14em]">{q.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}

            {feature ? (
              <Link href="/portfolio" className={cn("group mt-3 flex items-center gap-4 overflow-hidden border border-white/12 bg-white/[0.04] p-2.5 pr-4 backdrop-blur", itemMotion)} style={stagger(navItems.length + 2)}>
                <span className="relative h-20 w-14 shrink-0 overflow-hidden">
                  <Image src={feature.url} alt="" fill sizes="56px" quality={60} className="object-cover transition-transform duration-700 group-hover:scale-110" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="eyebrow block !text-[0.56rem] text-bronze-soft">Latest work</span>
                  <span className="mt-1 line-clamp-2 block font-display text-[1.25rem] leading-tight text-ivory">{feature.title}</span>
                </span>
                <ArrowUpRight size={16} className="shrink-0 text-white/50 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            ) : null}

            <div className={cn("mt-6 grid grid-cols-2 gap-2", itemMotion)} style={stagger(navItems.length + 3)}>
              <ButtonLink href="/collaborate" variant="light" size="lg" className="!px-3" trackEvent="collaboration_cta" trackLabel="mobile-menu">
                Collaborate
              </ButtonLink>
              <ButtonLink href="/commercial-kit" variant="outline-light" size="lg" className="!px-3">
                Commercials
              </ButtonLink>
            </div>

            <div className={cn("mt-auto pt-10", itemMotion)} style={stagger(navItems.length + 4)}>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[0.75rem] text-white/55">
                <li>
                  <Link href="/agency-partners" className="hover:text-ivory">
                    Agency partners
                  </Link>
                </li>
                <li>
                  <Link href="/commercial-kit#media-kit" className="hover:text-ivory">
                    Media kit
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-ivory">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-ivory">
                    Terms
                  </Link>
                </li>
              </ul>
              <p className="eyebrow mt-5 border-t border-white/10 pt-5 !text-[0.58rem] text-white/35">{credit}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
