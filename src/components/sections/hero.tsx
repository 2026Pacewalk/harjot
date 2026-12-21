import Image from "next/image";
import type { ContentOf } from "@/lib/content-schema";
import { ButtonLink } from "../ui/button";
import { Lines } from "../ui/typography";
import type { Poster } from "@/lib/visuals";
import { ReelWall } from "../visual/reel-wall";
import { HeroLoop } from "./hero-loop";

type Props = {
  content: ContentOf<"home.hero">;
  fallbackPoster?: string | null;
  availabilityNote?: string;
  posters?: Poster[];
};

export function HeroSection({ content, fallbackPoster, availabilityNote, posters }: Props) {
  const poster = content.posterUrl || fallbackPoster;
  const services = content.services.split("•").map((s) => s.trim()).filter(Boolean);

  return (
    <section className="theme-dark grain relative flex min-h-[100svh] flex-col overflow-hidden" aria-labelledby="hero-heading">
      <div className="absolute inset-0 -z-10" aria-hidden>
        {poster ? (
          poster.startsWith("/") ? (
            <Image src={poster} alt="" fill priority sizes="100vw" quality={75} className="object-cover opacity-75" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={poster} alt="" className="absolute inset-0 size-full object-cover opacity-75" fetchPriority="high" />
          )
        ) : posters?.length ? (
          <>
            <HeroBackdrop />
            <ReelWall posters={posters} columns={3} className="absolute inset-y-0 right-0 w-full opacity-40 md:w-[58%] md:opacity-100 lg:w-[44%]" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink from-25% via-ink/85 via-55% to-ink/5 md:from-45% lg:from-50%" />
          </>
        ) : (
          <HeroBackdrop />
        )}
        {content.loopVideoUrl ? <HeroLoop src={content.loopVideoUrl} /> : null}
        <div className={!poster && posters?.length ? "absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-ink/40" : "absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/25"} />
      </div>

      <div className="container-x flex flex-1 flex-col justify-end pb-8 pt-32 md:pb-14 md:pt-40">
        <div className="hero-rise max-w-[76rem]">
          <p className="eyebrow flex items-center gap-4 text-bronze-soft">
            <span className="hairline w-10 text-bronze-soft" aria-hidden />
            {content.eyebrow}
          </p>
          <h1 id="hero-heading" className="mt-7 font-display text-display-2xl text-ivory">
            <Lines text={content.headline} />
          </h1>
          <div className="mt-8 grid max-w-4xl gap-5 md:mt-10 md:grid-cols-2 md:gap-10">
            <p className="text-[1.08rem] leading-relaxed text-white/85 md:text-lg">{content.supporting}</p>
            <p className="text-[0.98rem] leading-relaxed text-white/55">{content.secondary}</p>
          </div>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/portfolio" variant="light" size="lg" arrow trackEvent="portfolio_view" trackLabel="hero">
              {content.primaryCta}
            </ButtonLink>
            <ButtonLink href="/collaborate" variant="outline-light" size="lg" trackEvent="collaboration_cta" trackLabel="hero">
              {content.secondaryCta}
            </ButtonLink>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-white/15 pt-6 md:mt-20 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-x-4 gap-y-2" aria-label="What's included">
            {services.map((s, i) => (
              <li key={s} className="eyebrow flex items-center gap-4 !text-[0.64rem] text-white/65">
                {i > 0 ? <span className="size-1 rounded-full bg-bronze-soft/70" aria-hidden /> : null}
                {s}
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-1 lg:items-end">
            <p className="eyebrow !text-[0.64rem] text-white/80">{content.credit}</p>
            {availabilityNote ? <p className="text-xs text-white/45">{availabilityNote}</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Used until a hero poster is uploaded: architectural perspective lines and the × motif. */
function HeroBackdrop() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_70%_30%,#2a2724_0%,#111_70%)]">
      <svg className="absolute inset-0 size-full text-white/[0.06]" preserveAspectRatio="none" viewBox="0 0 1600 1000" aria-hidden>
        <g stroke="currentColor" strokeWidth="1" fill="none">
          {Array.from({ length: 13 }, (_, i) => (
            <line key={`v${i}`} x1={1100} y1={380} x2={i * 133} y2={1000} />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`t${i}`} x1={1100} y1={380} x2={i * 200} y2={0} />
          ))}
          {[460, 560, 700, 880].map((y) => (
            <line key={y} x1={0} y1={y} x2={1600} y2={y} />
          ))}
        </g>
      </svg>
      <span className="absolute -right-[6vw] top-[8vh] font-display text-[62vw] italic leading-none text-white/[0.035] md:text-[44vw]">×</span>
    </div>
  );
}
