import Link from "next/link";
import type { ProjectCardData } from "@/lib/data";
import { cn } from "@/lib/utils";
import { ArrowRight } from "../ui/icons";
import { MediaFrame, type Ratio } from "../ui/media-frame";
import { SampleBadge } from "../ui/typography";

type Props = {
  project: ProjectCardData;
  ratio?: Ratio;
  size?: "md" | "lg";
  sizes?: string;
  priority?: boolean;
  className?: string;
};

export function ProjectCard({ project, ratio = "4/5", size = "md", sizes, priority, className }: Props) {
  const meta = [project.clientName, project.location, project.year].filter(Boolean).join(" · ");
  return (
    <article className={cn("group relative", className)}>
      <Link href={`/projects/${project.slug}`} className="block focus-visible:outline-offset-4" aria-label={`View project: ${project.title}`}>
        <MediaFrame
          src={project.heroImageUrl}
          alt={project.heroImageAlt ?? project.title}
          ratio={ratio}
          sizes={sizes ?? (size === "lg" ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw")}
          priority={priority}
          placeholderLabel={`Project image · ${ratio.replace("/", ":")}`}
          imgClassName="transition-transform duration-[1400ms] ease-[var(--ease-editorial)] group-hover:scale-[1.04]"
        >
          <span className="absolute left-3 top-3 flex gap-2">{project.isPlaceholder ? <SampleBadge /> : null}</span>
        </MediaFrame>
        <div className="mt-5 flex items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="eyebrow text-bronze-ink">
              {project.categories.map((c) => c.name).slice(0, 2).join(" / ") || "Project"}
              {project.harjotFeatured ? <span className="text-stone"> · Harjot featured</span> : null}
            </p>
            <h3 className={cn("mt-2 font-display leading-[1.05]", size === "lg" ? "text-display-md" : "text-[1.85rem]")}>{project.title}</h3>
            {meta ? <p className="mt-2 text-sm text-stone">{meta}</p> : null}
          </div>
          <span className="mt-6 inline-flex size-11 shrink-0 items-center justify-center border border-ink/15 transition-all duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory" aria-hidden>
            <ArrowRight size={18} />
          </span>
        </div>
      </Link>
    </article>
  );
}
