import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProjectCard } from "@/components/portfolio/project-card";
import { ShareProject, TrackView } from "@/components/portfolio/share-project";
import { CtaBand } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/site/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { ArrowLeft, Instagram } from "@/components/ui/icons";
import { MediaFrame } from "@/components/ui/media-frame";
import { Eyebrow, RichText, SampleBadge } from "@/components/ui/typography";
import { ReelGallery } from "@/components/video/reel-gallery";
import { toReelItem } from "@/components/video/types";
import { VideoPlayer } from "@/components/video/video-player";
import { getAllProjectSlugs, getContent, getProjectBySlug, getRelatedProjects } from "@/lib/data";
import { absolute, pageMetadata } from "@/lib/seo";
import { asStringArray, formatDate, siteUrl } from "@/lib/utils";

export async function generateStaticParams() {
  const slugs = await getAllProjectSlugs();
  return slugs.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  const meta = await pageMetadata({
    path: `/projects/${project.slug}`,
    title: project.seoTitle || project.title,
    description: project.seoDescription || project.excerpt || project.overview?.slice(0, 160),
    image: project.ogImageUrl || project.heroImageUrl,
    type: "article",
  });
  if (project.isPlaceholder) meta.robots = { index: false, follow: false };
  return meta;
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const [related, content] = await Promise.all([
    getRelatedProjects(project.id, project.categories.map((c) => c.id)),
    getContent("page.portfolio"),
  ]);

  const url = siteUrl(`/projects/${project.slug}`);
  const landscape = project.videos.filter((v) => v.orientation === "landscape");
  const vertical = project.videos.filter((v) => v.orientation !== "landscape");
  const mainVideo = landscape[0] ?? null;
  const gallery = project.media.filter((m) => m.kind === "gallery");
  const bts = project.media.filter((m) => m.kind === "bts");
  const deliverables = asStringArray(project.deliverables);
  const testimonial = project.testimonials[0];

  const facts = [
    ["Client / Brand", project.clientName],
    ["Category", project.categories.map((c) => c.name).join(", ")],
    ["Location", project.location],
    ["Shoot date", project.shootDate ? formatDate(project.shootDate, { month: "long", year: "numeric" }) : project.year ? String(project.year) : null],
    ["Featured presenter", project.harjotFeatured ? project.presenterLabel || "Harjot Singh Bains" : null],
    ["Production", "PACEWALK"],
  ].filter(([, v]) => v) as [string, string][];

  const narrative = [
    ["Project overview", project.overview],
    ["Campaign objective", project.objective],
    ["Creative approach", project.creativeApproach],
    ["Harjot's role", project.harjotFeatured ? project.harjotRole : null],
    ["Production by PACEWALK", project.productionNotes],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <>
      <TrackView event="project_view" label={project.slug} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: project.title,
            description: project.excerpt ?? project.overview ?? undefined,
            url,
            image: absolute(project.heroImageUrl),
            producer: { "@type": "Organization", name: "PACEWALK" },
            ...(project.clientName && !project.isPlaceholder ? { sponsor: { "@type": "Organization", name: project.clientName } } : {}),
            ...(project.location ? { locationCreated: { "@type": "Place", name: project.location } } : {}),
          },
          ...project.videos
            .filter((v) => v.posterUrl && (v.videoUrl || v.externalUrl))
            .map((v) => ({
              "@context": "https://schema.org",
              "@type": "VideoObject",
              name: v.title,
              description: v.description ?? project.title,
              thumbnailUrl: absolute(v.posterUrl),
              uploadDate: v.createdAt.toISOString(),
              ...(v.videoUrl ? { contentUrl: absolute(v.videoUrl) } : { embedUrl: v.externalUrl }),
            })),
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: siteUrl("/") },
              { "@type": "ListItem", position: 2, name: "Portfolio", item: siteUrl("/portfolio") },
              { "@type": "ListItem", position: 3, name: project.title, item: url },
            ],
          },
        ]}
      />

      {/* Hero */}
      <section className="theme-dark grain pt-28 md:pt-36">
        <div className="container-x">
          <div className="hero-rise">
            <Link href="/portfolio" className="eyebrow inline-flex min-h-11 items-center gap-2 text-white/60 hover:text-white">
              <ArrowLeft size={16} /> Portfolio
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Eyebrow dark>{project.categories.map((c) => c.name).join(" / ") || "Project"}</Eyebrow>
              {project.isPlaceholder ? <SampleBadge dark /> : null}
            </div>
            <h1 className="mt-5 max-w-5xl font-display text-display-xl">{project.title}</h1>
            {project.excerpt ? <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/65">{project.excerpt}</p> : null}
          </div>
        </div>
        <div className="container-x mt-12 md:mt-16">
          {mainVideo ? (
            <VideoPlayer video={toReelItem({ ...mainVideo, category: null, project: null })} ratio="16/9" priority />
          ) : (
            <MediaFrame src={project.heroImageUrl} alt={project.heroImageAlt ?? project.title} ratio="21/9" dark priority sizes="100vw" placeholderLabel="Project hero · 21:9" className="min-h-64" />
          )}
        </div>
        <div className="container-x">
          <dl className="grid grid-cols-2 gap-x-8 border-b border-white/10 py-8 md:grid-cols-3 lg:grid-cols-6">
            {facts.map(([k, v]) => (
              <div key={k} className="py-3">
                <dt className="eyebrow !text-[0.6rem] text-white/45">{k}</dt>
                <dd className="mt-2 text-[0.95rem] text-white/90">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {project.isPlaceholder ? (
        <div className="border-b border-line bg-mist">
          <p className="container-x py-4 text-sm text-ink/75">
            <strong>Sample case study.</strong> This page shows the layout only. Replace it with a real, client-approved project in Admin → Projects.
          </p>
        </div>
      ) : null}

      {/* Narrative */}
      {narrative.length ? (
        <section className="section-y">
          <div className="container-x space-y-14 md:space-y-20">
            {narrative.map(([title, body], i) => (
              <article key={title} className="grid gap-6 border-t border-line pt-8 md:grid-cols-12 md:gap-10" data-reveal>
                <div className="md:col-span-4">
                  <p className="eyebrow tabular-nums text-bronze-ink">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="mt-3 font-display text-[2.2rem] leading-none">{title}</h2>
                </div>
                <RichText text={body} className="max-w-2xl text-[1.08rem] leading-relaxed text-ink/80 md:col-span-8" />
              </article>
            ))}

            {deliverables.length ? (
              <article className="grid gap-6 border-t border-line pt-8 md:grid-cols-12 md:gap-10" data-reveal>
                <div className="md:col-span-4">
                  <p className="eyebrow text-bronze-ink">Deliverables</p>
                  <h2 className="mt-3 font-display text-[2.2rem] leading-none">What was produced</h2>
                </div>
                <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 md:col-span-8">
                  {deliverables.map((d) => (
                    <li key={d} className="bg-paper px-5 py-4">
                      {d}
                    </li>
                  ))}
                </ul>
              </article>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* More films */}
      {landscape.length > 1 ? (
        <section className="theme-dark grain section-y">
          <div className="container-x">
            <Eyebrow dark>Films</Eyebrow>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {landscape.slice(1).map((v) => (
                <div key={v.id}>
                  <VideoPlayer video={toReelItem({ ...v, category: null, project: null })} ratio="16/9" sizes="(min-width: 768px) 50vw, 100vw" />
                  <p className="mt-3 text-sm text-white/70">{v.title}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Reels */}
      {vertical.length ? (
        <section className="section-y bg-paper">
          <div className="container-x">
            <div className="flex items-end justify-between gap-6">
              <h2 className="font-display text-display-md">Reels</h2>
              {project.instagramUrl ? (
                <a href={project.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em]">
                  <Instagram size={16} /> Watch on Instagram
                </a>
              ) : null}
            </div>
            <div className="mt-10">
              <ReelGallery reels={vertical.map((v) => toReelItem({ ...v, category: null, project: null }))} dark={false} layout="grid" />
            </div>
          </div>
        </section>
      ) : null}

      {/* Gallery */}
      {gallery.length ? (
        <section className="section-y">
          <div className="container-x">
            <h2 className="font-display text-display-md">Gallery</h2>
            <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
              {gallery.map((m, i) => (
                <li key={m.id} className={i % 5 === 0 ? "col-span-2 md:col-span-2 md:row-span-2" : ""}>
                  <MediaFrame src={m.url} alt={m.alt ?? project.title} ratio={i % 5 === 0 ? "3/2" : "4/5"} sizes="(min-width: 768px) 33vw, 50vw" className="h-full" />
                  {m.caption ? <p className="mt-2 text-xs text-stone">{m.caption}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Behind the scenes */}
      {bts.length ? (
        <section className="section-y bg-mist">
          <div className="container-x">
            <h2 className="font-display text-display-md">Behind the scenes</h2>
            <ul className="no-scrollbar -mx-[clamp(1.25rem,4vw,3rem)] mt-10 flex snap-x gap-4 overflow-x-auto px-[clamp(1.25rem,4vw,3rem)]">
              {bts.map((m) => (
                <li key={m.id} className="w-[70vw] shrink-0 snap-start sm:w-[40vw] lg:w-[28vw]">
                  <MediaFrame src={m.url} alt={m.alt ?? "Behind the scenes"} ratio="4/5" sizes="(min-width: 1024px) 28vw, 70vw" />
                  {m.caption ? <p className="mt-2 text-xs text-stone">{m.caption}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Results — verified only */}
      {project.results.length ? (
        <section className="theme-dark grain section-y">
          <div className="container-x">
            <Eyebrow dark>Results</Eyebrow>
            <h2 className="mt-4 font-display text-display-md">Verified campaign results</h2>
            <ul className="mt-10 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {project.results.map((r) => (
                <li key={r.id} className="bg-ink p-6">
                  <p className="font-display text-[3rem] leading-none tabular-nums">{r.value}</p>
                  <p className="eyebrow mt-3 text-bronze-soft">{r.metric}</p>
                  <p className="mt-3 text-xs text-white/45">
                    {r.reportingPeriod}
                    {r.source ? ` · ${r.source}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Testimonial — permission confirmed only */}
      {testimonial ? (
        <section className="section-y">
          <figure className="container-x max-w-5xl">
            <blockquote className="font-display text-display-md">
              <span className="text-bronze">“</span>
              {testimonial.quote}
              <span className="text-bronze">”</span>
            </blockquote>
            <figcaption className="mt-8 text-sm text-stone">
              <strong className="text-ink">{testimonial.clientName}</strong>
              {[testimonial.designation, testimonial.company].filter(Boolean).length ? `, ${[testimonial.designation, testimonial.company].filter(Boolean).join(", ")}` : ""}
            </figcaption>
          </figure>
        </section>
      ) : null}

      <section className="border-y border-line py-8">
        <div className="container-x">
          <ShareProject url={url} title={project.title} />
        </div>
      </section>

      {related.length ? (
        <section className="section-y">
          <div className="container-x">
            <div className="flex items-end justify-between gap-6">
              <h2 className="font-display text-display-md">Related projects</h2>
              <ButtonLink href="/portfolio" variant="link" arrow>
                All work
              </ButtonLink>
            </div>
            <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.id}>
                  <ProjectCard project={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand heading={content.ctaHeading} text={content.ctaText}>
        <ButtonLink href="/collaborate" variant="light" size="lg" arrow trackEvent="collaboration_cta" trackLabel={`project:${project.slug}`}>
          Create your collaboration
        </ButtonLink>
        <ButtonLink href="/commercial-kit" variant="outline-light" size="lg">
          Request commercials
        </ButtonLink>
      </CtaBand>
    </>
  );
}
