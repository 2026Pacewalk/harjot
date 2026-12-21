import { Suspense } from "react";
import { PortfolioGrid } from "@/components/portfolio/portfolio-grid";
import { ProjectCard } from "@/components/portfolio/project-card";
import { CtaBand, PageHero } from "@/components/sections/page-hero";
import { ReelsSection } from "@/components/sections/showcase";
import { ButtonLink } from "@/components/ui/button";
import { getContent, getFeaturedReels, getPortfolio, getPortfolioCategories } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const c = await getContent("page.portfolio");
  return pageMetadata({ path: "/portfolio", title: "Portfolio", description: c.intro });
}

export default async function PortfolioPage() {
  const [content, reelsContent, projects, categories, reels] = await Promise.all([
    getContent("page.portfolio"),
    getContent("home.reels"),
    getPortfolio(),
    getPortfolioCategories(),
    getFeaturedReels(12),
  ]);

  const items = projects.map((p, i) => ({
    id: p.id,
    categorySlugs: p.categories.map((c) => c.slug),
    node: <ProjectCard project={p} priority={i < 3} />,
  }));
  const filters = categories.map((c) => ({ slug: c.slug, name: c.name, count: c._count.projects }));

  return (
    <>
      <PageHero label={content.label} heading={content.heading} intro={content.intro} />

      <section className="pb-24 md:pb-36">
        <div className="container-x">
          {projects.length ? (
            <Suspense
              fallback={
                <ul className="mt-[4.5rem] grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => (
                    <li key={item.id}>{item.node}</li>
                  ))}
                </ul>
              }
            >
              <PortfolioGrid categories={filters} items={items} />
            </Suspense>
          ) : (
            <div className="border border-line bg-paper p-10 md:p-16">
              <p className="font-display text-display-md">Case studies are being prepared.</p>
              <p className="mt-4 max-w-lg text-stone">In the meantime, watch recent reels below or request the media kit.</p>
              <ButtonLink href="/commercial-kit#media-kit" variant="outline" className="mt-8">
                Download media kit
              </ButtonLink>
            </div>
          )}
        </div>
      </section>

      <ReelsSection reels={reels} content={reelsContent} index="02" />

      <CtaBand heading={content.ctaHeading} text={content.ctaText} dark={false}>
        <ButtonLink href="/collaborate" size="lg" arrow trackEvent="collaboration_cta" trackLabel="portfolio">
          Start collaboration
        </ButtonLink>
        <ButtonLink href="/collaborations" variant="outline" size="lg">
          See collaboration options
        </ButtonLink>
      </CtaBand>
    </>
  );
}
