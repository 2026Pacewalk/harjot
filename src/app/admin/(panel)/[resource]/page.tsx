import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader, Badge, EmptyState, Flash, Td, Th, adminButton } from "@/components/admin/ui";
import { delegate, getResource, type Column } from "@/lib/admin/resources";
import { requireUser } from "@/lib/auth";
import { formatDate, truncate } from "@/lib/utils";
import { toggleResourceFlag } from "../../actions/resources";

export default async function ResourceListPage({ params, searchParams }: PageProps<"/admin/[resource]">) {
  const { resource } = await params;
  const config = getResource(resource);
  if (!config) notFound();
  await requireUser(config.area);
  const sp = await searchParams;

  const rows = await delegate(config.model).findMany({ orderBy: config.orderBy });
  const publishField = config.fields.find((f) => f.name === "isPublished" || f.name === "isVisible" || f.name === "isActive")?.name;

  return (
    <>
      <AdminPageHeader
        title={config.label}
        description={config.description}
        actions={
          <Link href={`/admin/${config.key}/new`} className={adminButton.primary}>
            + New {config.singular.toLowerCase()}
          </Link>
        }
      />
      <Flash saved={Boolean(sp.saved)} message={sp.deleted ? `${config.singular} deleted.` : undefined} />
      {typeof sp.error === "string" ? <p className="mb-6 border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger">{sp.error}</p> : null}
      {config.notice ? <p className="mb-6 border-l-2 border-bronze bg-mist px-4 py-3 text-sm text-ink/80">{config.notice}</p> : null}

      {rows.length ? (
        <div className="overflow-x-auto border border-line bg-paper">
          <table className="w-full min-w-[40rem]">
            <thead>
              <tr>
                {config.columns.map((c) => (
                  <Th key={c.key}>{c.label}</Th>
                ))}
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const id = String(row.id);
                return (
                  <tr key={id} className="hover:bg-ivory">
                    {config.columns.map((c, i) => (
                      <Td key={c.key}>
                        {i === 0 ? (
                          <Link href={`/admin/${config.key}/${id}`} className="font-semibold hover:underline">
                            {truncate(String(row[c.key] ?? "Untitled"), 80)}
                          </Link>
                        ) : (
                          <CellValue column={c} row={row} />
                        )}
                      </Td>
                    ))}
                    <Td className="whitespace-nowrap text-right">
                      {publishField ? (
                        <form action={toggleResourceFlag.bind(null, config.key, id, publishField)} className="inline">
                          <button className={adminButton.ghost}>{row[publishField] ? "Hide" : "Show"}</button>
                        </form>
                      ) : null}
                      <Link href={`/admin/${config.key}/${id}`} className={adminButton.ghost}>
                        Edit
                      </Link>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title={`No ${config.label.toLowerCase()} yet`}
          text="Sections that depend on this content stay hidden on the website until something is published."
          action={
            <Link href={`/admin/${config.key}/new`} className={adminButton.primary}>
              Add the first one
            </Link>
          }
        />
      )}
    </>
  );
}

function CellValue({ column, row }: { column: Column; row: Record<string, unknown> }) {
  const v = row[column.key];
  if (column.format === "boolean") return v ? <Badge tone="positive">Yes</Badge> : <Badge tone="muted">No</Badge>;
  if (column.format === "date") return <span className="text-stone">{v instanceof Date ? formatDate(v) : "—"}</span>;
  if (column.format === "flags") {
    const flags = [row.isShowreel && "Showreel", row.isFeatured && "Featured", row.harjotFeatured && "Harjot"].filter(Boolean) as string[];
    return (
      <span className="flex flex-wrap gap-1">
        {flags.length ? flags.map((f) => <Badge key={f}>{f}</Badge>) : <span className="text-stone">—</span>}
      </span>
    );
  }
  return <span className="text-ink/80">{v === null || v === undefined || v === "" ? "—" : truncate(String(v), 60)}</span>;
}
