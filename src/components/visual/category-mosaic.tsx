import Image from "next/image";
import Link from "next/link";
import type { CategoryLink, Poster } from "@/lib/visuals";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "../ui/icons";

/**
 * Image-led category tiles in a bento layout. Each tile uses a reel cover from
 * that category when available, otherwise the next unused cover.
 */
export function CategoryMosaic({ items, posters, className }: { items: CategoryLink[]; posters: Poster[]; className?: string }) {
  if (!items.length) return null;

  const used = new Set<string>();
  const pick = (slug: string) => {
    const match = posters.find((p) => p.category === slug && !used.has(p.url)) ?? posters.find((p) => !used.has(p.url)) ?? posters[used.size % Math.max(posters.length, 1)];
    if (match) used.add(match.url);
    return match;
  };

  const featureLast = items.length === 6;

  return (
    <ul className={cn("grid auto-rows-[190px] grid-cols-2 gap-3 sm:auto-rows-[240px] md:gap-4 lg:auto-rows-[260px] lg:grid-cols-4", className)}>
      {items.map((item, i) => {
        const poster = pick(item.slug);
        const big = i === 0;
        const wide = featureLast && i === items.length - 1;
        return (
          <li key={item.label} className={cn(big && "col-span-2 row-span-2", wide && "col-span-2 lg:col-span-4")} data-reveal style={{ ["--reveal-delay" as string]: i * 70 }}>
            <Link href={item.href} className="group relative block size-full overflow-hidden bg-ink text-ivory">
              {poster ? (
                <Image
                  src={poster.url}
                  alt=""
                  fill
                  sizes={big ? "(min-width: 1024px) 50vw, 100vw" : wide ? "100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  quality={75}
                  className={cn("object-cover transition-transform duration-[1600ms] ease-[var(--ease-editorial)] group-hover:scale-[1.06]", wide && "object-[50%_30%]")}
                />
              ) : (
                <span className="media-placeholder is-dark absolute inset-0" />
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10 transition-colors duration-700 group-hover:from-black/80" aria-hidden />
              <span className="absolute inset-0 ring-1 ring-inset ring-white/0 transition-all duration-700 group-hover:ring-white/20" aria-hidden />

              <span className="absolute left-4 top-4 flex items-center gap-3 md:left-6 md:top-6">
                <span className="eyebrow tabular-nums !text-[0.62rem] text-bronze-soft">{String(i + 1).padStart(2, "0")}</span>
                <span className="h-px w-6 bg-bronze-soft/60 transition-all duration-700 group-hover:w-12" aria-hidden />
              </span>
              <span className="absolute right-4 top-4 flex size-10 translate-y-1 items-center justify-center rounded-full border border-white/30 bg-white/10 opacity-0 backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 md:right-6 md:top-6">
                <ArrowUpRight size={16} />
              </span>

              <span className="absolute inset-x-4 bottom-4 md:inset-x-6 md:bottom-6">
                <span className={cn("block font-display leading-[0.95] tracking-[-0.01em]", big ? "text-[2.6rem] md:text-[4.2rem]" : wide ? "text-[2.2rem] md:text-[3.4rem]" : "text-[1.7rem] md:text-[2.2rem]")}>
                  {item.label}
                </span>
                {poster && (big || wide) ? <span className="mt-2 block max-w-md truncate text-xs text-white/60">{poster.title}</span> : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
