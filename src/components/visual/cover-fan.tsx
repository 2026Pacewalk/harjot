import Image from "next/image";
import type { Poster } from "@/lib/visuals";
import { cn } from "@/lib/utils";

/**
 * Three portrait cards fanned like prints on a desk; they spread apart on hover.
 * If a profile photograph exists it takes the centre card.
 */
export function CoverFan({ posters, photo, className }: { posters: Poster[]; photo?: { url: string; alt: string } | null; className?: string }) {
  const cards = [posters[1], photo ? { url: photo.url, alt: photo.alt } : posters[0], posters[2]].filter(Boolean) as { url: string; alt: string }[];
  if (cards.length < 1) return null;

  const pose = [
    "-translate-x-[38%] -rotate-[9deg] group-hover:-translate-x-[62%] group-hover:-rotate-[13deg]",
    "z-10 group-hover:-translate-y-4 group-hover:scale-[1.03]",
    "translate-x-[38%] rotate-[9deg] group-hover:translate-x-[62%] group-hover:rotate-[13deg]",
  ];

  return (
    <div className={cn("group relative mx-auto aspect-[4/5] w-full max-w-[26rem]", className)}>
      {cards.map((card, i) => (
        <div
          key={`${card.url}-${i}`}
          className={cn(
            "absolute inset-x-[14%] inset-y-0 overflow-hidden bg-graphite shadow-[0_50px_90px_-40px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition-transform duration-[1100ms] ease-[var(--ease-editorial)]",
            cards.length === 3 ? pose[i] : pose[1],
          )}
        >
          <Image src={card.url} alt={i === 1 ? card.alt : ""} fill priority={i === 1} sizes="(min-width: 1024px) 26vw, 70vw" quality={80} className="object-cover" />
          {i !== 1 ? <div className="absolute inset-0 bg-black/35" aria-hidden /> : null}
        </div>
      ))}
    </div>
  );
}
