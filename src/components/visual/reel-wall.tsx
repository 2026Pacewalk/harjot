import Image from "next/image";
import type { Poster } from "@/lib/visuals";
import { cn } from "@/lib/utils";

/**
 * Decorative "wall of work": columns of reel covers drifting slowly in opposite
 * directions. CSS-only; stops automatically for prefers-reduced-motion.
 */
export function ReelWall({ posters, columns = 3, className, tone = "dark" }: { posters: Poster[]; columns?: 2 | 3 | 4 | 5; className?: string; tone?: "dark" | "light" }) {
  if (posters.length < 3) return null;

  const cols = Array.from({ length: columns }, (_, c) => {
    const offset = (c * Math.ceil(posters.length / columns)) % posters.length;
    return [...posters.slice(offset), ...posters.slice(0, offset)];
  });

  return (
    <div
      aria-hidden
      className={cn(
        "grid gap-3 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)] md:gap-4",
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {cols.map((list, c) => (
        <div
          key={c}
          className={cn("flex flex-col gap-3 will-change-transform md:gap-4", c % 2 ? "animate-wall-down" : "animate-wall-up", c % 2 === 1 && "-mt-24")}
          style={{ animationDuration: `${52 + c * 14}s` }}
        >
          {[...list, ...list].map((p, i) => (
            <div key={i} className={cn("relative aspect-[9/16] shrink-0 overflow-hidden", tone === "dark" ? "bg-graphite" : "bg-mist")}>
              {p.url.startsWith("/") ? (
                <Image src={p.url} alt="" fill sizes="(min-width: 1024px) 16vw, 34vw" quality={60} className="object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
