"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Item = { name: string; href: string };

/**
 * Industries as an editorial word wall. On pointer devices a preview card follows the
 * cursor while hovering a word; on touch it's a simple wrap of tappable links.
 */
export function IndustryCloud({ items, posters = [] }: { items: Item[]; posters?: { url: string }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const wrap = useRef<HTMLDivElement>(null);

  const move = (e: React.MouseEvent) => {
    const r = wrap.current?.getBoundingClientRect();
    if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };

  return (
    <div ref={wrap} className="relative" onMouseMove={move} onMouseLeave={() => setActive(null)}>
      <ul className="flex flex-wrap items-baseline gap-x-3 gap-y-1 md:gap-x-5 md:gap-y-2" aria-label="Industries">
        {items.map((item, i) => {
          const isActive = active === i;
          const dimmed = active !== null && !isActive;
          return (
            <li key={item.name} className="flex items-baseline gap-3 md:gap-5">
              <Link
                href={item.href}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className={cn(
                  "group relative font-display text-[2.1rem] leading-[1.15] tracking-[-0.01em] outline-none transition-all duration-500 ease-[var(--ease-editorial)] sm:text-[2.8rem] md:text-[3.6rem] xl:text-[4.4rem]",
                  isActive ? "italic text-bronze-soft" : dimmed ? "text-white/20" : "text-ivory/90 hover:text-bronze-soft",
                )}
              >
                <sup className={cn("mr-1 align-super font-sans text-[0.55rem] font-semibold tabular-nums tracking-widest transition-colors md:text-[0.65rem]", isActive ? "text-bronze-soft" : "text-white/30")}>
                  {String(i + 1).padStart(2, "0")}
                </sup>
                {item.name}
              </Link>
              {i < items.length - 1 ? (
                <span aria-hidden className={cn("font-display text-2xl italic transition-colors duration-500 md:text-4xl", dimmed ? "text-bronze-soft/15" : "text-bronze-soft/60")}>
                  ×
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>

      {posters.length ? (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute left-0 top-0 z-20 hidden w-48 transition-[opacity,scale] duration-300 ease-out [@media(hover:hover)]:block",
            active !== null ? "scale-100 opacity-100" : "scale-75 opacity-0",
          )}
          style={{ translate: `${pos.x + 24}px ${pos.y - 140}px` }}
        >
          <div className="relative aspect-[3/4] overflow-hidden bg-graphite shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/15">
            {posters.map((p, i) => (
              <Image
                key={p.url}
                src={p.url}
                alt=""
                fill
                sizes="192px"
                quality={60}
                className={cn("object-cover transition-opacity duration-300", active !== null && active % posters.length === i ? "opacity-100" : "opacity-0")}
              />
            ))}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-3 pb-3 pt-10">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-bronze-soft">See related work →</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
