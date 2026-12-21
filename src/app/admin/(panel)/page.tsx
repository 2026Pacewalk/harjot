import Link from "next/link";
import { Badge, BarList, Card, ColumnChart, StatCard, Td, Th, AdminPageHeader } from "@/components/admin/ui";
import { getLaunchReadiness } from "@/lib/admin/readiness";
import { can, requireUser } from "@/lib/auth";
import { collaborationTypeLabel, leadStatusLabel, leadStatusTone, leadTypeLabel } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";

const CONFIRMED = ["confirmed", "shoot_scheduled", "production", "published", "completed"];
const QUALIFIED = ["qualified", "commercial_requested", "commercial_sent", "follow_up", "negotiation", ...CONFIRMED];
const CLOSED = ["completed", "not_interested", "rejected"];

export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  const user = await requireUser();
  const sp = await searchParams;
  const readiness = await getLaunchReadiness();
  const outstanding = readiness.filter((r) => !r.done);

  if (!can(user.role, "leads")) {
    return (
      <>
        <AdminPageHeader title={`Welcome, ${user.name.split(" ")[0]}`} description="Manage website content from the menu." />
        <ReadinessCard items={readiness} />
      </>
    );
  }

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday.getTime() + 86400_000);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400_000);
  const base = { isSpam: false };

  const [total, fresh, qualified, commercialsSent, confirmed, upcomingShoots, completed, bySource, byIndustry, byType, byLocation, monthly, followUps, recent, whatsappClicks, mediaKitDownloads] =
    await Promise.all([
      db.lead.count({ where: base }),
      db.lead.count({ where: { ...base, status: "new" } }),
      db.lead.count({ where: { ...base, status: { in: QUALIFIED } } }),
      db.lead.count({ where: { ...base, status: "commercial_sent" } }),
      db.lead.count({ where: { ...base, status: { in: CONFIRMED } } }),
      db.lead.count({ where: { ...base, OR: [{ shootDate: { gte: startOfToday } }, { status: "shoot_scheduled" }] } }),
      db.lead.count({ where: { ...base, status: "completed" } }),
      db.lead.groupBy({ by: ["utmSource"], where: base, _count: { _all: true } }),
      db.lead.groupBy({ by: ["industry"], where: base, _count: { _all: true } }),
      db.lead.groupBy({ by: ["collaborationType"], where: base, _count: { _all: true } }),
      db.lead.groupBy({ by: ["location"], where: base, _count: { _all: true } }),
      db.lead.findMany({ where: { ...base, createdAt: { gte: sixMonthsAgo } }, select: { createdAt: true } }),
      db.lead.findMany({
        where: { ...base, followUpAt: { lt: endOfToday }, status: { notIn: CLOSED } },
        orderBy: { followUpAt: "asc" },
        take: 8,
        select: { id: true, name: true, company: true, followUpAt: true, status: true },
      }),
      db.lead.findMany({ where: base, orderBy: { createdAt: "desc" }, take: 8 }),
      db.trackedEvent.count({ where: { type: "whatsapp_click", createdAt: { gte: thirtyDaysAgo } } }),
      db.mediaKitDownload.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    ]);

  const toBars = (rows: { _count: { _all: number } }[], key: (r: never) => string | null) =>
    rows
      .map((r) => ({ label: key(r as never) || "Not specified", value: r._count._all }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString("en-IN", { month: "short" }), value: 0 };
  });
  for (const { createdAt } of monthly) {
    const m = months.find((x) => x.key === `${createdAt.getFullYear()}-${createdAt.getMonth()}`);
    if (m) m.value++;
  }

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description={`Good to see you, ${user.name.split(" ")[0]}.`}
        actions={
          <Link href="/admin/leads?status=new" className="inline-flex min-h-10 items-center bg-ink px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ivory">
            Review new leads
          </Link>
        }
      />
      {sp.denied ? <p className="mb-6 border-l-2 border-warning bg-warning/5 px-4 py-3 text-sm text-warning">Your role doesn&apos;t have access to that section.</p> : null}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        <StatCard label="Total leads" value={total} href="/admin/leads" />
        <StatCard label="New leads" value={fresh} href="/admin/leads?status=new" />
        <StatCard label="Qualified" value={qualified} />
        <StatCard label="Commercials sent" value={commercialsSent} href="/admin/leads?status=commercial_sent" />
        <StatCard label="Confirmed deals" value={confirmed} />
        <StatCard label="Upcoming shoots" value={upcomingShoots} href="/admin/leads?status=shoot_scheduled" />
        <StatCard label="Completed" value={completed} href="/admin/leads?status=completed" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Monthly leads" description="Last 6 months" className="lg:col-span-2">
          <ColumnChart data={months.map(({ label, value }) => ({ label, value }))} />
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm">
            <p>
              <span className="font-display text-2xl tabular-nums">{whatsappClicks}</span> <span className="text-stone">WhatsApp clicks · 30 days</span>
            </p>
            <p>
              <span className="font-display text-2xl tabular-nums">{mediaKitDownloads}</span> <span className="text-stone">Media kit requests · 30 days</span>
            </p>
          </div>
        </Card>
        <Card title="Follow-ups due" description="Today or overdue">
          {followUps.length ? (
            <ul className="divide-y divide-line">
              {followUps.map((l) => (
                <li key={l.id} className="py-2.5">
                  <Link href={`/admin/leads/${l.id}`} className="flex items-center justify-between gap-3 hover:underline">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{l.name}</span>
                      <span className="block truncate text-xs text-stone">{l.company}</span>
                    </span>
                    <span className={l.followUpAt! < startOfToday ? "text-xs font-semibold text-danger" : "text-xs text-stone"}>{formatDate(l.followUpAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-stone">Nothing due. 🎯</p>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <Card title="Lead source">
          <BarList data={toBars(bySource, (r: { utmSource: string | null }) => r.utmSource ?? "Direct / organic")} />
        </Card>
        <Card title="Industry">
          <BarList data={toBars(byIndustry, (r: { industry: string | null }) => r.industry)} />
        </Card>
        <Card title="Collaboration type">
          <BarList data={toBars(byType, (r: { collaborationType: string | null }) => (r.collaborationType ? collaborationTypeLabel(r.collaborationType) : null))} />
        </Card>
        <Card title="Location">
          <BarList data={toBars(byLocation, (r: { location: string | null }) => r.location)} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Recent leads" className="xl:col-span-2" actions={<Link href="/admin/leads" className="text-xs font-semibold underline underline-offset-4">All leads</Link>}>
          {recent.length ? (
            <div className="-m-5 overflow-x-auto">
              <table className="w-full min-w-[40rem]">
                <thead>
                  <tr>
                    <Th>Lead</Th>
                    <Th>Type</Th>
                    <Th>Source</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((l) => (
                    <tr key={l.id} className="hover:bg-ivory">
                      <Td>
                        <Link href={`/admin/leads/${l.id}`} className="font-medium hover:underline">
                          {l.name}
                        </Link>
                        <span className="block text-xs text-stone">{l.company}</span>
                      </Td>
                      <Td className="text-stone">{leadTypeLabel(l.type)}</Td>
                      <Td className="text-stone">{l.utmCampaign || l.utmSource || "Direct"}</Td>
                      <Td>
                        <Badge tone={leadStatusTone(l.status)}>{leadStatusLabel(l.status)}</Badge>
                      </Td>
                      <Td className="whitespace-nowrap text-stone">{formatDate(l.createdAt)}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-stone">Leads from the website will appear here.</p>
          )}
        </Card>
        <ReadinessCard items={readiness} outstanding={outstanding.length} />
      </div>
    </>
  );
}

function ReadinessCard({ items, outstanding }: { items: Awaited<ReturnType<typeof getLaunchReadiness>>; outstanding?: number }) {
  const remaining = outstanding ?? items.filter((i) => !i.done).length;
  return (
    <Card title="Launch readiness" description={remaining ? `${remaining} item(s) need real content or configuration` : "Everything is in place"}>
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item.label}>
            <Link href={item.href} className="group flex items-start gap-3 text-sm">
              <span
                className={
                  item.done
                    ? "mt-0.5 flex size-4 shrink-0 items-center justify-center bg-success text-[0.6rem] text-white"
                    : item.critical
                      ? "mt-0.5 size-4 shrink-0 border-2 border-danger"
                      : "mt-0.5 size-4 shrink-0 border-2 border-ink/25"
                }
                aria-hidden
              >
                {item.done ? "✓" : ""}
              </span>
              <span className="min-w-0">
                <span className={item.done ? "text-stone line-through decoration-ink/20" : "group-hover:underline"}>{item.label}</span>
                {!item.done && item.detail ? <span className="block text-xs text-stone">{item.detail}</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
