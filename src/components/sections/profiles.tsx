import type { Profile, Statistic } from "@prisma/client";
import Image from "next/image";
import type { ContentOf } from "@/lib/content-schema";
import type { Settings } from "@/lib/settings-schema";
import { asStringArray, cn, formatDate } from "@/lib/utils";
import type { CategoryLink, Poster } from "@/lib/visuals";
import { CategoryMosaic } from "../visual/category-mosaic";
import { CoverFan } from "../visual/cover-fan";
import { ButtonLink } from "../ui/button";
import { TrackedAnchor } from "../ui/tracked-anchor";
import { ArrowUpRight, Instagram } from "../ui/icons";
import { Lines, SampleBadge } from "../ui/typography";

/** Verified, manually maintained metrics. Renders nothing when none exist. */
export function StatsGrid({ stats, dark, className }: { stats: Statistic[]; dark?: boolean; className?: string }) {
  if (!stats.length) return null;
  return (
    <dl className={cn("grid grid-cols-2 border-t md:grid-cols-3", dark ? "border-white/15" : "border-line", className)}>
      {stats.map((s) => (
        <div key={s.id} className={cn("border-b py-6 pr-4", dark ? "border-white/15" : "border-line")}>
          <dt className={cn("text-[0.78rem] font-medium", dark ? "text-white/60" : "text-stone")}>{s.label}</dt>
          <dd className="mt-2 font-display text-[2.6rem] leading-none tabular-nums">{s.value}</dd>
          {s.lastUpdated ? (
            <dd className={cn("mt-2 text-[0.68rem]", dark ? "text-white/40" : "text-stone/80")}>
              Updated {formatDate(s.lastUpdated, { month: "short", year: "numeric" })}
              {s.source ? ` · ${s.source}` : ""}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

export function AvailabilityNote({ settings, dark, className }: { settings: Settings; dark?: boolean; className?: string }) {
  const status = settings.general.availability;
  const color = status === "available" ? "bg-success" : status === "limited" ? "bg-warning" : "bg-danger";
  const label =
    status === "not_accepting" ? "Currently not accepting new collaborations." : status === "limited" ? "Limited availability." : null;
  return (
    <p className={cn("flex items-start gap-2.5 text-xs leading-relaxed", dark ? "text-white/55" : "text-stone", className)}>
      <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", color)} aria-hidden />
      <span>
        {label ? <strong className={cn("font-semibold", dark ? "text-white/80" : "text-ink")}>{label} </strong> : null}
        {settings.general.availabilityNote}
      </span>
    </p>
  );
}

/** Maps presentation categories to the matching collaboration format. */
const FORMAT_FOR: [RegExp, string][] = [
  [/showcase/i, "project_showcase"],
  [/walkthrough|tour/i, "property_tour"],
  [/brand/i, "brand_feature"],
  [/conversation|interview/i, "interview"],
  [/lifestyle|experience/i, "experience"],
  [/event/i, "event"],
  [/product/i, "product_integration"],
];

export function HarjotFeature({
  profile,
  stats,
  content,
  showSample,
  instagramUrl,
  posters = [],
  reachNote,
  index = "04",
}: {
  profile: Profile | null;
  stats: Statistic[];
  content: ContentOf<"home.harjot">;
  showSample: boolean;
  instagramUrl?: string;
  posters?: Poster[];
  reachNote?: string;
  index?: string;
}) {
  if (!profile) return null;
  const categories = asStringArray(profile.categories);
  const reach = stats.slice(0, 3);
  const [first, ...restName] = content.heading.split(" ");

  return (
    <section className="theme-dark grain relative overflow-hidden py-20 md:py-32" aria-labelledby="harjot-heading">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-10 size-[38rem] rounded-full bg-bronze/15 blur-[140px]" />
      <span aria-hidden className="pointer-events-none absolute -right-10 bottom-0 select-none font-display text-[40vw] italic leading-[0.7] text-white/[0.025] lg:text-[26vw]">
        HSB
      </span>

      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-6">
          <div className="flex items-center gap-4 text-bronze-soft" data-reveal>
            <span className="eyebrow tabular-nums">{index}</span>
            <span className="hairline w-10" aria-hidden />
            <span className="eyebrow">{content.label}</span>
            {showSample && profile.isPlaceholder ? <SampleBadge dark className="ml-1" /> : null}
          </div>

          <h2 id="harjot-heading" className="mt-6 font-display text-[clamp(3.6rem,10vw,8rem)] leading-[0.86] tracking-[-0.03em]" data-reveal>
            {first}
            {restName.length ? <span className="block italic text-bronze-soft">{restName.join(" ")}.</span> : null}
          </h2>

          {/* Fan of reel covers — shown between heading and text on mobile */}
          <div className="relative mt-10 lg:hidden" data-reveal>
            <HarjotFan profile={profile} posters={posters} />
          </div>

          {profile.shortIntro ? (
            <p className="relative mt-10 pl-8 font-display text-[1.6rem] leading-[1.3] text-white/85 md:text-[2rem]" data-reveal>
              <span aria-hidden className="absolute -left-1 -top-3 font-display text-6xl leading-none text-bronze-soft">“</span>
              {profile.shortIntro}
            </p>
          ) : null}

          {categories.length ? (
            <ul className="mt-9 flex flex-wrap gap-2" data-reveal aria-label="What Harjot presents">
              {categories.map((c, i) => {
                const type = FORMAT_FOR.find(([re]) => re.test(c))?.[1];
                const poster = posters.length ? posters[(i + 2) % posters.length] : null;
                return (
                  <li key={c}>
                    <a
                      href={type ? `/collaborate?type=${type}` : "/collaborations"}
                      className="group inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] py-1 pl-1 pr-4 text-[0.85rem] text-white/80 backdrop-blur transition-all duration-500 hover:border-bronze-soft/60 hover:bg-bronze-soft/10 hover:text-ivory"
                    >
                      {poster ? (
                        <span className="relative size-8 overflow-hidden rounded-full">
                          <Image src={poster.url} alt="" fill sizes="32px" quality={50} className="object-cover transition-transform duration-500 group-hover:scale-125" />
                        </span>
                      ) : (
                        <span className="size-2 rounded-full bg-bronze-soft" aria-hidden />
                      )}
                      {c}
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {reach.length ? (
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/12 pt-6" data-reveal>
              {reach.map((s) => (
                <div key={s.id}>
                  <dd className="font-display text-[2.2rem] leading-none tabular-nums md:text-[2.8rem]">{s.value.replace(/ views$/i, "")}</dd>
                  <dt className="eyebrow mt-2 !text-[0.56rem] text-white/45">{s.label}</dt>
                </div>
              ))}
            </dl>
          ) : null}
          {reach.length && reachNote ? <p className="mt-3 text-[0.68rem] text-white/35">{reachNote}</p> : null}

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center" data-reveal>
            <ButtonLink href="/harjot-singh-bains" variant="light" size="lg" arrow>
              {content.cta}
            </ButtonLink>
            {instagramUrl ? (
              <TrackedAnchor
                href={instagramUrl}
                event="instagram_click"
                label="harjot-home"
                className="inline-flex min-h-14 items-center justify-center gap-2.5 border border-white/25 px-6 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-white hover:text-ink"
              >
                <Instagram size={17} /> Watch on Instagram
              </TrackedAnchor>
            ) : null}
          </div>
        </div>

        <div className="relative hidden lg:col-span-6 lg:block" data-reveal>
          <HarjotFan profile={profile} posters={posters} />
        </div>
      </div>
    </section>
  );
}

function HarjotFan({ profile, posters }: { profile: Profile; posters: Poster[] }) {
  return (
    <div className="relative px-6 py-8 lg:px-10">
      <CoverFan posters={posters} photo={profile.photoUrl ? { url: profile.photoUrl, alt: profile.photoAlt ?? profile.name } : null} />
      {profile.title ? (
        <span className="absolute left-0 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink/70 px-3.5 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ivory backdrop-blur-md lg:left-4">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-red-500" />
          </span>
          On camera
        </span>
      ) : null}
      {posters.length ? (
        <span className="absolute bottom-2 right-0 z-20 max-w-[15rem] border border-white/12 bg-ink/75 px-4 py-3 backdrop-blur-md lg:right-4">
          <span className="eyebrow block !text-[0.55rem] text-bronze-soft">Latest on camera</span>
          <span className="mt-1 line-clamp-2 block font-display text-[1.1rem] leading-tight text-ivory">{posters[0].title}</span>
        </span>
      ) : null}
    </div>
  );
}

export function Property1313Feature({
  profile,
  stats,
  content,
  showSample,
  instagramUrl,
  categoryLinks = [],
  posters = [],
  index = "07",
}: {
  profile: Profile | null;
  stats: Statistic[];
  content: ContentOf<"home.property1313">;
  showSample: boolean;
  instagramUrl?: string;
  categoryLinks?: CategoryLink[];
  posters?: Poster[];
  index?: string;
}) {
  if (!profile) return null;
  return (
    <section className="section-y bg-mist" aria-labelledby="p1313-heading">
      <div className="container-x">
        <div className="flex items-center gap-4 text-bronze-ink" data-reveal>
          <span className="eyebrow tabular-nums">{index}</span>
          <span className="hairline w-10" aria-hidden />
          <span className="eyebrow">{content.label}</span>
          {showSample && profile.isPlaceholder ? <SampleBadge className="ml-2" /> : null}
        </div>
        <h2 id="p1313-heading" className="mt-6 font-display text-display-2xl" data-reveal>
          {content.heading.replace("1313", "")}
          <span className="italic text-bronze">{content.heading.includes("1313") ? "1313" : ""}</span>
        </h2>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4" data-reveal>
            <p className="text-lg leading-relaxed text-ink/80">{content.text}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <ButtonLink href="/property1313" variant="outline" arrow>
                {content.cta}
              </ButtonLink>
              {instagramUrl ? (
                <TrackedAnchor href={instagramUrl} event="instagram_click" label="property1313-home" className="inline-flex min-h-11 items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ink/80 hover:text-ink">
                  <Instagram size={17} /> Follow
                </TrackedAnchor>
              ) : null}
            </div>
          </div>
          <div className="lg:col-span-8">
            <CategoryMosaic items={categoryLinks} posters={posters} />
          </div>
        </div>
        <div className="mt-4">
          <StatsGrid stats={stats} className="mt-10" />
        </div>
      </div>
    </section>
  );
}

export function PacewalkSection({
  profile,
  content,
  pacewalkUrl,
  index = "16",
}: {
  profile: Profile | null;
  content: ContentOf<"home.pacewalk">;
  pacewalkUrl: string;
  index?: string;
}) {
  const capabilities = asStringArray(profile?.capabilities);
  const rows = [0, 1, 2].map((r) => capabilities.filter((_, i) => i % 3 === r));
  const flow = ["Idea", "Camera", "Audience"];

  return (
    <section className="section-y relative overflow-hidden" aria-labelledby="pacewalk-heading">
      <span aria-hidden className="pointer-events-none absolute -left-6 top-10 select-none font-display text-[22vw] font-medium leading-none tracking-[-0.04em] text-ink/[0.035]">
        PACEWALK
      </span>
      <div className="container-x relative grid gap-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <div className="mb-6 flex items-center gap-4 text-bronze-ink" data-reveal>
            <span className="eyebrow tabular-nums">{index}</span>
            <span className="hairline w-10" aria-hidden />
            <span className="eyebrow">{content.label}</span>
          </div>
          <h2 id="pacewalk-heading" className="font-display text-display-lg" data-reveal>
            <Lines text={content.heading} />
          </h2>
          <p className="mt-8 max-w-lg text-lg leading-relaxed text-ink/70" data-reveal>
            {content.text}
          </p>

          <ol className="mt-10 flex items-center gap-3" data-reveal aria-label="From idea to audience">
            {flow.map((step, i) => (
              <li key={step} className="flex items-center gap-3">
                <span className="rounded-full border border-ink/15 bg-paper px-4 py-2 font-display text-[1.35rem] italic leading-none">{step}</span>
                {i < flow.length - 1 ? <span className="h-px w-6 bg-bronze sm:w-10" aria-hidden /> : null}
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap gap-3" data-reveal>
            <ButtonLink href="/pacewalk" size="lg" arrow>
              {content.cta}
            </ButtonLink>
            <ButtonLink href={pacewalkUrl} variant="outline" size="lg" arrow="up-right" trackEvent="pacewalk_click" trackLabel="home-section">
              pacewalk.com
            </ButtonLink>
          </div>
        </div>

        {capabilities.length ? (
          <div className="relative -mx-[clamp(1.25rem,4vw,3rem)] space-y-3 overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] lg:col-span-7 lg:mx-0" aria-label="PACEWALK capabilities">
            {rows.map((row, r) => (
              <div key={r} className="flex w-max gap-3 animate-marquee" style={{ animationDuration: `${38 + r * 9}s`, animationDirection: r % 2 ? "reverse" : "normal" }}>
                {[...row, ...row, ...row, ...row].map((cap, i) => (
                  <span
                    key={`${cap}-${i}`}
                    aria-hidden={i >= row.length}
                    className={cn(
                      "whitespace-nowrap rounded-full px-6 py-3.5 font-display text-[1.6rem] leading-none md:text-[2.1rem]",
                      (i + r) % 3 === 0 ? "bg-ink text-ivory" : (i + r) % 3 === 1 ? "border border-ink/20 text-ink" : "bg-bronze/15 italic text-bronze-ink",
                    )}
                  >
                    {cap}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function SocialLinkRow({ links, dark }: { links: { label: string; href?: string }[]; dark?: boolean }) {
  const visible = links.filter((l) => l.href);
  if (!visible.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2">
      {visible.map((l) => (
        <li key={l.label}>
          <TrackedAnchor
            href={l.href!}
            event="instagram_click"
            label={l.label}
            className={cn("inline-flex min-h-11 items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em]", dark ? "text-white/80 hover:text-white" : "text-ink/75 hover:text-ink")}
          >
            {l.label} <ArrowUpRight size={14} />
          </TrackedAnchor>
        </li>
      ))}
    </ul>
  );
}
