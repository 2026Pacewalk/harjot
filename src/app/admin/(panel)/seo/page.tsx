import { RecordForm } from "@/components/admin/record-form";
import { AdminPageHeader, Badge } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import type { FieldDef } from "@/lib/fields";
import { saveSeoEntry } from "../../actions/site";

const STATIC_ROUTES = ["/", "/portfolio", "/harjot-singh-bains", "/property1313", "/collaborations", "/commercial-kit", "/pacewalk", "/agency-partners", "/collaborate", "/contact"];

const FIELDS: FieldDef[] = [
  { name: "title", label: "Meta title", type: "text", help: "Page title only — the site name is appended automatically.", wide: true },
  { name: "description", label: "Meta description", type: "textarea", rows: 2, help: "Aim for 140–160 characters.", wide: true },
  { name: "ogImage", label: "Social share image (1200×630)", type: "image" },
  { name: "canonical", label: "Canonical URL", type: "text", placeholder: "Leave blank for this page's own URL" },
  {
    name: "robots",
    label: "Robots",
    type: "select",
    options: [
      { value: "index,follow", label: "Index, follow (default)" },
      { value: "noindex,follow", label: "No index, follow" },
      { value: "noindex,nofollow", label: "No index, no follow" },
    ],
  },
];

export default async function SeoPage() {
  await requireUser("content");
  const [entries, projects, landing] = await Promise.all([
    db.seoEntry.findMany(),
    db.project.findMany({ select: { slug: true, title: true }, orderBy: { title: "asc" } }),
    db.landingPage.findMany({ select: { slug: true, audience: true } }),
  ]);

  const routes = [
    ...STATIC_ROUTES.map((p) => ({ path: p, label: p })),
    ...landing.map((l) => ({ path: `/collaborate/${l.slug}`, label: `Landing · ${l.audience}` })),
    ...projects.map((p) => ({ path: `/projects/${p.slug}`, label: `Project · ${p.title}` })),
  ];

  return (
    <>
      <AdminPageHeader
        title="SEO"
        description="Per-page overrides. Defaults come from Settings → Default SEO; projects also have their own SEO fields. The sitemap is generated automatically at /sitemap.xml."
        actions={
          <a href="/sitemap.xml" target="_blank" className="inline-flex min-h-10 items-center border border-ink/20 bg-paper px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em]">
            Sitemap ↗
          </a>
        }
      />
      <ul className="space-y-2">
        {routes.map((r) => {
          const entry = entries.find((e) => e.path === r.path);
          return (
            <li key={r.path}>
              <details className="group border border-line bg-paper">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-sm font-medium">{r.label}</span>
                    <span className="block font-mono text-[0.65rem] text-stone">{r.path}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    {entry ? <Badge tone="positive">Customised</Badge> : <Badge tone="muted">Default</Badge>}
                    <span className="text-xs text-stone group-open:hidden">Edit</span>
                  </span>
                </summary>
                <div className="border-t border-line p-5">
                  <RecordForm fields={FIELDS} values={{ title: entry?.title ?? "", description: entry?.description ?? "", ogImage: entry?.ogImage ?? "", canonical: entry?.canonical ?? "", robots: entry?.robots ?? "" }} action={saveSeoEntry.bind(null, r.path)} submitLabel="Save SEO" />
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </>
  );
}
