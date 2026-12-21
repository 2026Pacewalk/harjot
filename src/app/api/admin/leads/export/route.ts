import { leadWhere, readLeadFilters } from "@/lib/admin/leads-query";
import { can, getSessionUser } from "@/lib/auth";
import { campaignScopeLabel, collaborationTypeLabel, leadStatusLabel, leadTypeLabel } from "@/lib/constants";
import { db } from "@/lib/db";
import { asStringArray } from "@/lib/utils";

/** CSV export of the filtered lead list. Guards against spreadsheet formula injection. */
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user || !can(user.role, "leads")) return new Response("Unauthorized", { status: 401 });

  const sp = Object.fromEntries(new URL(request.url).searchParams.entries());
  const leads = await db.lead.findMany({
    where: leadWhere(readLeadFilters(sp)),
    orderBy: { createdAt: "desc" },
    include: { assignedTo: { select: { name: true } }, package: { select: { title: true } } },
    take: 10000,
  });

  const columns: [string, (l: (typeof leads)[number]) => unknown][] = [
    ["Lead ID", (l) => l.code],
    ["Date", (l) => l.createdAt.toISOString()],
    ["Type", (l) => leadTypeLabel(l.type)],
    ["Status", (l) => leadStatusLabel(l.status)],
    ["Name", (l) => l.name],
    ["Company", (l) => l.company],
    ["Designation", (l) => l.designation],
    ["Phone", (l) => l.phone],
    ["WhatsApp", (l) => l.whatsapp],
    ["Email", (l) => l.email],
    ["Instagram", (l) => l.instagram],
    ["Website", (l) => l.website],
    ["Brand", (l) => l.brand],
    ["Industry", (l) => l.industry],
    ["Project", (l) => l.projectName],
    ["Location", (l) => l.location],
    ["Shoot location", (l) => l.shootLocation],
    ["Collaboration type", (l) => collaborationTypeLabel(l.collaborationType)],
    ["Campaign scope", (l) => campaignScopeLabel(l.campaignScope)],
    ["Package", (l) => l.package?.title],
    ["Budget", (l) => l.budget],
    ["Preferred shoot date", (l) => l.preferredDate],
    ["Timeline", (l) => l.timeline],
    ["Deliverables", (l) => asStringArray(l.deliverables).join("; ")],
    ["Goals", (l) => l.goals],
    ["Message", (l) => l.message],
    ["UTM source", (l) => l.utmSource],
    ["UTM medium", (l) => l.utmMedium],
    ["UTM campaign", (l) => l.utmCampaign],
    ["UTM content", (l) => l.utmContent],
    ["UTM term", (l) => l.utmTerm],
    ["Referrer", (l) => l.referrer],
    ["Landing page", (l) => l.landingPage],
    ["Assigned to", (l) => l.assignedTo?.name],
    ["Follow-up", (l) => l.followUpAt?.toISOString().slice(0, 10)],
    ["Shoot date", (l) => l.shootDate?.toISOString().slice(0, 10)],
  ];

  const cell = (value: unknown) => {
    let s = value == null ? "" : String(value);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };

  const csv = [columns.map(([h]) => cell(h)).join(","), ...leads.map((l) => columns.map(([, get]) => cell(get(l))).join(","))].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
