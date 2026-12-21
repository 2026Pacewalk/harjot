import Link from "next/link";
import { AdminPageHeader, Badge, EmptyState, Flash, Td, Th, adminButton } from "@/components/admin/ui";
import { filtersToQuery, leadWhere, readLeadFilters } from "@/lib/admin/leads-query";
import { requireUser } from "@/lib/auth";
import { LEAD_STATUSES, LEAD_TYPES, collaborationTypeLabel, leadStatusLabel, leadStatusTone, leadTypeLabel } from "@/lib/constants";
import { db } from "@/lib/db";
import { cn, formatDate } from "@/lib/utils";

const PAGE_SIZE = 25;

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  await requireUser("leads");
  const sp = await searchParams;
  const filters = readLeadFilters(sp);
  const page = Math.max(1, Number(sp.page) || 1);
  const where = leadWhere(filters);

  const [leads, total, statusCounts, campaigns, users] = await Promise.all([
    db.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { assignedTo: { select: { name: true } }, _count: { select: { attachments: true } } },
    }),
    db.lead.count({ where }),
    db.lead.groupBy({ by: ["status"], where: { isSpam: false }, _count: { _all: true } }),
    db.lead.findMany({ where: { utmCampaign: { not: null } }, distinct: ["utmCampaign"], select: { utmCampaign: true }, take: 100 }),
    db.user.findMany({ where: { isActive: true }, select: { id: true, name: true } }),
  ]);

  const countFor = (s: string) => statusCounts.find((c) => c.status === s)?._count._all ?? 0;
  const allCount = statusCounts.reduce((n, c) => n + c._count._all, 0);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <AdminPageHeader
        title="Leads"
        description="Every collaboration enquiry, commercial request and media kit download, with campaign attribution."
        actions={
          <a href={`/api/admin/leads/export${filtersToQuery(filters)}`} className={adminButton.secondary}>
            Export CSV
          </a>
        }
      />
      <Flash message={sp.deleted ? "Lead deleted." : undefined} />

      <nav aria-label="Filter by status" className="no-scrollbar -mx-4 mb-5 overflow-x-auto px-4">
        <ul className="flex min-w-max gap-1.5">
          <li>
            <StatusTab href={`/admin/leads${filtersToQuery({ ...filters, status: undefined, page: undefined } as never)}`} active={!filters.status} label="All" count={allCount} />
          </li>
          {LEAD_STATUSES.map((s) => (
            <li key={s.value}>
              <StatusTab href={`/admin/leads${filtersToQuery(filters, { status: s.value, page: "" })}`} active={filters.status === s.value} label={s.label} count={countFor(s.value)} />
            </li>
          ))}
        </ul>
      </nav>

      <form className="mb-6 grid gap-2 border border-line bg-paper p-3 sm:grid-cols-2 lg:grid-cols-6" role="search">
        {filters.status ? <input type="hidden" name="status" value={filters.status} /> : null}
        <input name="q" defaultValue={filters.q} placeholder="Search name, company, phone, email, ID…" className="h-10 border border-line px-3 text-sm outline-none focus:border-ink lg:col-span-2" aria-label="Search leads" />
        <select name="type" defaultValue={filters.type ?? ""} className="h-10 border border-line bg-paper px-2 text-sm" aria-label="Lead type">
          <option value="">All types</option>
          {LEAD_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <select name="campaign" defaultValue={filters.campaign ?? ""} className="h-10 border border-line bg-paper px-2 text-sm" aria-label="Campaign">
          <option value="">All campaigns</option>
          {campaigns.map((c) => (
            <option key={c.utmCampaign} value={c.utmCampaign!}>
              {c.utmCampaign}
            </option>
          ))}
        </select>
        <select name="assigned" defaultValue={filters.assigned ?? ""} className="h-10 border border-line bg-paper px-2 text-sm" aria-label="Assigned to">
          <option value="">Anyone</option>
          <option value="none">Unassigned</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <button className={cn(adminButton.primary, "flex-1")}>Filter</button>
          <Link href="/admin/leads" className={adminButton.ghost}>
            Reset
          </Link>
        </div>
        <label className="flex items-center gap-2 text-xs text-stone sm:col-span-2 lg:col-span-6">
          <input type="checkbox" name="spam" value="1" defaultChecked={filters.spam === "1"} /> Show spam only
        </label>
      </form>

      {leads.length ? (
        <div className="overflow-x-auto border border-line bg-paper">
          <table className="w-full min-w-[64rem]">
            <thead>
              <tr>
                <Th>Lead</Th>
                <Th>Type</Th>
                <Th>Collaboration</Th>
                <Th>Budget</Th>
                <Th>Campaign</Th>
                <Th>Status</Th>
                <Th>Follow-up</Th>
                <Th>Owner</Th>
                <Th>Received</Th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="hover:bg-ivory">
                  <Td>
                    <Link href={`/admin/leads/${l.id}`} className="font-semibold hover:underline">
                      {l.name}
                    </Link>
                    <span className="block text-xs text-stone">
                      {[l.company, l.location].filter(Boolean).join(" · ")}
                    </span>
                    <span className="block font-mono text-[0.65rem] text-stone">
                      {l.code}
                      {l._count.attachments ? ` · 📎 ${l._count.attachments}` : ""}
                    </span>
                  </Td>
                  <Td className="text-stone">{leadTypeLabel(l.type)}</Td>
                  <Td>{collaborationTypeLabel(l.collaborationType) || <span className="text-stone">—</span>}</Td>
                  <Td className="whitespace-nowrap">{l.budget ?? <span className="text-stone">—</span>}</Td>
                  <Td className="text-xs">
                    {l.utmCampaign || l.utmSource ? (
                      <>
                        <span className="block">{l.utmCampaign ?? "—"}</span>
                        <span className="block text-stone">{[l.utmSource, l.utmMedium].filter(Boolean).join(" / ")}</span>
                      </>
                    ) : (
                      <span className="text-stone">Direct</span>
                    )}
                  </Td>
                  <Td>
                    <Badge tone={leadStatusTone(l.status)}>{leadStatusLabel(l.status)}</Badge>
                  </Td>
                  <Td className={cn("whitespace-nowrap text-xs", l.followUpAt && l.followUpAt < new Date() ? "font-semibold text-danger" : "text-stone")}>{formatDate(l.followUpAt) || "—"}</Td>
                  <Td className="text-xs text-stone">{l.assignedTo?.name ?? "—"}</Td>
                  <Td className="whitespace-nowrap text-xs text-stone">{formatDate(l.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No leads found" text={filters.q || filters.status ? "Try a different filter." : "Enquiries from the website will appear here."} />
      )}

      {pages > 1 ? (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm">
          <span className="text-stone">
            Page {page} of {pages} · {total} leads
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link className={adminButton.secondary} href={`/admin/leads${filtersToQuery(filters, { page: String(page - 1) })}`}>
                Previous
              </Link>
            ) : null}
            {page < pages ? (
              <Link className={adminButton.secondary} href={`/admin/leads${filtersToQuery(filters, { page: String(page + 1) })}`}>
                Next
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </>
  );
}

function StatusTab({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn("inline-flex min-h-9 items-center gap-2 border px-3 text-xs font-medium", active ? "border-ink bg-ink text-ivory" : "border-line bg-paper text-ink/75 hover:border-ink/40")}
    >
      {label}
      <span className={cn("tabular-nums", active ? "text-ivory/60" : "text-stone")}>{count}</span>
    </Link>
  );
}
