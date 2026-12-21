import Link from "next/link";
import { AdminPageHeader, Badge } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { CONTENT_SCHEMA } from "@/lib/content-schema";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";

export default async function ContentIndexPage({ searchParams }: PageProps<"/admin/content">) {
  await requireUser("content");
  const sp = await searchParams;
  const pageFilter = typeof sp.page === "string" ? sp.page : undefined;
  const stored = await db.contentBlock.findMany({ select: { key: true, updatedAt: true } });
  const pages = [...new Set(CONTENT_SCHEMA.map((s) => s.page))];

  return (
    <>
      <AdminPageHeader title="Page Content" description="Headings, descriptions, CTAs and section copy across the website. Projects, videos, packages and FAQs are managed in their own sections." />
      <nav className="mb-6 flex flex-wrap gap-2" aria-label="Filter by page">
        <Link href="/admin/content" className={`border px-3 py-1.5 text-xs font-medium ${!pageFilter ? "border-ink bg-ink text-ivory" : "border-line bg-paper"}`}>
          All
        </Link>
        {pages.map((p) => (
          <Link key={p} href={`/admin/content?page=${encodeURIComponent(p)}`} className={`border px-3 py-1.5 text-xs font-medium ${pageFilter === p ? "border-ink bg-ink text-ivory" : "border-line bg-paper"}`}>
            {p}
          </Link>
        ))}
      </nav>

      {pages
        .filter((p) => !pageFilter || p === pageFilter)
        .map((page) => (
          <section key={page} className="mb-8">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-stone">{page}</h2>
            <ul className="divide-y divide-line border border-line bg-paper">
              {CONTENT_SCHEMA.filter((s) => s.page === page).map((s) => {
                const row = stored.find((r) => r.key === s.key);
                return (
                  <li key={s.key}>
                    <Link href={`/admin/content/${s.key}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-ivory">
                      <span>
                        <span className="block text-sm font-medium">{s.label}</span>
                        <span className="block font-mono text-[0.65rem] text-stone">{s.key}</span>
                      </span>
                      <span className="text-right text-xs text-stone">{row ? `Updated ${formatDateTime(row.updatedAt)}` : <Badge tone="muted">Default copy</Badge>}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
    </>
  );
}
