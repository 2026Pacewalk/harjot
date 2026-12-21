import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Lines } from "../ui/typography";

type PageHeroProps = {
  label?: string;
  heading: string;
  intro?: string | null;
  children?: ReactNode;
  aside?: ReactNode;
  dark?: boolean;
  className?: string;
};

/** Editorial page opener used by every inner page. Accounts for the fixed header. */
export function PageHero({ label, heading, intro, children, aside, dark, className }: PageHeroProps) {
  return (
    <section className={cn("pb-14 pt-32 md:pb-20 md:pt-44", dark && "theme-dark grain", className)}>
      <div className="container-x">
        <div className="hero-rise grid gap-10 md:grid-cols-12 md:items-end">
          <div className={cn(aside ? "md:col-span-8" : "md:col-span-10")}>
            {label ? (
              <p className={cn("eyebrow flex items-center gap-4", dark ? "text-bronze-soft" : "text-bronze-ink")}>
                <span className="hairline w-10" aria-hidden />
                {label}
              </p>
            ) : null}
            <h1 className="mt-6 font-display text-display-2xl">
              <Lines text={heading} />
            </h1>
            {intro ? <p className={cn("mt-8 max-w-2xl text-lg leading-relaxed md:text-xl", dark ? "text-white/70" : "text-ink/70")}>{intro}</p> : null}
            {children ? <div className="mt-10">{children}</div> : null}
          </div>
          {aside ? <div className="md:col-span-4">{aside}</div> : null}
        </div>
      </div>
    </section>
  );
}

export function CtaBand({ heading, text, children, dark = true, className }: { heading: string; text?: string | null; children?: ReactNode; dark?: boolean; className?: string }) {
  return (
    <section className={cn("py-20 md:py-32", dark ? "theme-dark grain" : "bg-mist", className)}>
      <div className="container-x grid gap-10 md:grid-cols-12 md:items-end">
        <h2 className="font-display text-display-xl md:col-span-7" data-reveal>
          <Lines text={heading} />
        </h2>
        <div className="flex flex-col gap-8 md:col-span-5" data-reveal>
          {text ? <p className={cn("text-lg leading-relaxed", dark ? "text-white/65" : "text-ink/70")}>{text}</p> : null}
          {children ? <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
