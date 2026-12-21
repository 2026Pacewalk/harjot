import type { ContentOf } from "@/lib/content-schema";
import type { ProjectCardData, VideoData } from "@/lib/data";
import { ProjectIndex, type IndexProject } from "../portfolio/project-index";
import { ButtonLink } from "../ui/button";
import { SectionHeader } from "../ui/typography";
import { ReelGallery } from "../video/reel-gallery";
import { toReelItem } from "../video/types";
import { VideoPlayer } from "../video/video-player";

export function ShowreelSection({ video, content, index = "03" }: { video: VideoData | null; content: ContentOf<"home.showreel">; index?: string }) {
  if (!video) return null;
  return (
    <section className="theme-dark grain section-y" aria-labelledby="showreel-heading">
      <div className="container-x">
        <SectionHeader index={index} label={content.label} heading={content.heading} text={content.text} dark />
        <div className="mt-12 md:mt-16" data-reveal>
          <VideoPlayer video={toReelItem(video)} ratio="16/9" caption={video.durationSec ? `Showreel · ${Math.round(video.durationSec)}s` : "Showreel"} />
        </div>
      </div>
      <span id="showreel-heading" className="sr-only">
        {content.heading}
      </span>
    </section>
  );
}

export function FeaturedProjectsSection({ projects, content, index = "05" }: { projects: ProjectCardData[]; content: ContentOf<"home.projects">; index?: string }) {
  if (!projects.length) return null;
  const items: IndexProject[] = projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    image: p.heroImageUrl,
    location: p.location,
    client: p.clientName,
    categories: p.categories.map((c) => c.name),
    excerpt: p.excerpt,
    harjot: p.harjotFeatured,
    sample: p.isPlaceholder,
  }));
  const [first, ...rest] = content.heading.split(" ");

  return (
    <section className="section-y relative overflow-hidden bg-paper">
      <span aria-hidden className="pointer-events-none absolute -right-8 top-8 select-none font-display text-[26vw] italic leading-none text-ink/[0.03] lg:text-[18vw]">
        Work
      </span>
      <div className="container-x relative">
        <div className="mb-12 grid gap-8 md:mb-16 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7" data-reveal>
            <div className="mb-6 flex items-center gap-4 text-bronze-ink">
              <span className="eyebrow tabular-nums">{index}</span>
              <span className="hairline w-10" aria-hidden />
              <span className="eyebrow">{content.label}</span>
            </div>
            <h2 className="font-display text-display-xl">
              {first} <span className="italic text-bronze">{rest.join(" ")}</span>
            </h2>
          </div>
          <div className="flex flex-col items-start gap-5 md:col-span-5 md:items-end md:text-right" data-reveal>
            <p className="max-w-sm leading-relaxed text-stone">{content.text}</p>
            <div className="flex items-center gap-5">
              <span className="font-display text-[3rem] leading-none tabular-nums text-ink/80">{String(projects.length).padStart(2, "0")}</span>
              <ButtonLink href="/portfolio" variant="link" arrow trackEvent="portfolio_view" trackLabel="featured-projects">
                {content.cta}
              </ButtonLink>
            </div>
          </div>
        </div>
        <div data-reveal>
          <ProjectIndex projects={items} />
        </div>
      </div>
    </section>
  );
}

export function ReelsSection({ reels, content, index = "06" }: { reels: VideoData[]; content: ContentOf<"home.reels">; index?: string }) {
  if (!reels.length) return null;
  return (
    <section className="theme-dark grain section-y overflow-hidden">
      <div className="container-x">
        <SectionHeader index={index} label={content.label} heading={content.heading} text={content.text} dark />
        <div className="mt-12 md:mt-16" data-reveal>
          <ReelGallery reels={reels.map(toReelItem)} />
        </div>
      </div>
    </section>
  );
}
