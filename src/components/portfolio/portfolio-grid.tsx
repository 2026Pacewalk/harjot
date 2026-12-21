"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Category = { slug: string; name: string; count: number };
type Item = { id: string; categorySlugs: string[]; node: ReactNode };

/**
 * Client-side filtering without a page reload. The active filter is mirrored to
 * ?category= so filtered views can be shared; cards are pre-rendered on the server.
 */
export function PortfolioGrid({ categories, items }: { categories: Category[]; items: Item[] }) {
  const searchParams = useSearchParams();
  const initial = searchParams.get("category") ?? "all";
  const [active, setActive] = useState(categories.some((c) => c.slug === initial) ? initial : "all");

  useEffect(() => {
    track("portfolio_view", { category: active });
  }, [active]);

  const visible = useMemo(() => (active === "all" ? items : items.filter((i) => i.categorySlugs.includes(active))), [active, items]);

  const select = (slug: string) => {
    setActive(slug);
    const url = new URL(window.location.href);
    if (slug === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", slug);
    window.history.replaceState(null, "", url);
  };

  return (
    <div>
      <div className="no-scrollbar -mx-[clamp(1.25rem,4vw,3rem)] overflow-x-auto px-[clamp(1.25rem,4vw,3rem)]">
        <div role="toolbar" aria-label="Filter projects by category" className="flex min-w-max gap-2 border-b border-line pb-5">
          <FilterButton active={active === "all"} onClick={() => select("all")} count={items.length}>
            All
          </FilterButton>
          {categories.map((c) => (
            <FilterButton key={c.slug} active={active === c.slug} onClick={() => select(c.slug)} count={c.count}>
              {c.name}
            </FilterButton>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} projects
      </p>

      <ul className="mt-12 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <li key={item.id} className="animate-[rise_.7s_var(--ease-editorial)_both]">
            {item.node}
          </li>
        ))}
      </ul>

      {!visible.length ? (
        <div className="mt-12 border border-line bg-paper p-10 text-center">
          <p className="font-display text-3xl">New work in this category is on the way.</p>
          <button type="button" onClick={() => select("all")} className="mt-4 text-sm underline underline-offset-4">
            View all projects
          </button>
        </div>
      ) : null}
    </div>
  );
}

function FilterButton({ active, onClick, count, children }: { active: boolean; onClick: () => void; count: number; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 border px-4 text-[0.8rem] font-medium transition-colors",
        active ? "border-ink bg-ink text-ivory" : "border-line bg-paper text-ink/75 hover:border-ink/40 hover:text-ink",
      )}
    >
      {children}
      <span className={cn("text-[0.68rem] tabular-nums", active ? "text-ivory/60" : "text-stone")}>{count}</span>
    </button>
  );
}
