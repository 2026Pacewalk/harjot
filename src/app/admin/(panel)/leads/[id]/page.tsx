import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ConfirmSubmit, LeadContactActions } from "@/components/admin/lead-contact";
import { AdminPageHeader, Badge, Card, adminButton } from "@/components/admin/ui";
import { can, requireUser } from "@/lib/auth";
import { LEAD_STATUSES, campaignScopeLabel, collaborationTypeLabel, leadStatusLabel, leadStatusTone, leadTypeLabel } from "@/lib/constants";
import { db } from "@/lib/db";
import { asStringArray, formatDateTime, normalizePhone } from "@/lib/utils";
import { addLeadNote, assignLead, deleteLead, logLeadContact, toggleLeadSpam, updateLeadSchedule, updateLeadStatus } from "../../../actions/leads";

export default async function LeadDetailPage({ params }: PageProps<"/admin/leads/[id]">) {
  const user = await requireUser("leads");
  const { id } = await params;
  const lead = await db.lead.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, name: true } },
      package: { select: { title: true } },
      notes: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      statusHistory: { include: { changedBy: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      activities: { include: { actor: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      attachments: { orderBy: { createdAt: "asc" } },
      emails: { orderBy: { createdAt: "desc" } },
      mediaKitEvents: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!lead) notFound();
  const users = await db.user.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } });

  const waNumber = normalizePhone(lead.whatsapp || lead.phone);
  const waHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(`Hello ${lead.name.split(" ")[0]}, this is PACEWALK regarding your Property1313 × Harjot Singh Bains collaboration enquiry (${lead.code}).`)}`
    : null;

  const timeline = [
    ...lead.statusHistory.map((h) => ({
      id: `s-${h.id}`,
      at: h.createdAt,
      who: h.changedBy?.name ?? "System",
      title: h.fromStatus ? `${leadStatusLabel(h.fromStatus)} → ${leadStatusLabel(h.toStatus)}` : `Status: ${leadStatusLabel(h.toStatus)}`,
      body: h.note,
      kind: "status",
    })),
    ...lead.notes.map((n) => ({ id: `n-${n.id}`, at: n.createdAt, who: n.author?.name ?? "—", title: "Note", body: n.body, kind: "note" })),
    ...lead.activities.map((a) => ({ id: `a-${a.id}`, at: a.createdAt, who: a.actor?.name ?? "System", title: a.detail ?? a.type, body: null, kind: a.type })),
    ...lead.emails.map((e) => ({ id: `e-${e.id}`, at: e.createdAt, who: "System", title: `Email ${e.status}: ${e.subject}`, body: e.error, kind: "email" })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime());

  const dateInput = (d: Date | null) => (d ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) : "");

  return (
    <>
      <AdminPageHeader
        back={{ href: "/admin/leads", label: "Leads" }}
        title={lead.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs">{lead.code}</span>
            <Badge tone={leadStatusTone(lead.status)}>{leadStatusLabel(lead.status)}</Badge>
            <Badge>{leadTypeLabel(lead.type)}</Badge>
            {lead.isSpam ? <Badge tone="danger">Spam</Badge> : null}
            <span>Received {formatDateTime(lead.createdAt)}</span>
          </span>
        }
        actions={
          <LeadContactActions
            phone={lead.phone}
            whatsappHref={waHref}
            email={lead.email}
            emailSubject={`Your collaboration enquiry ${lead.code} — Property1313 × Harjot Singh Bains`}
            log={logLeadContact.bind(null, lead.id)}
          />
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Contact">
            <Facts
              rows={[
                ["Name", lead.name],
                ["Company", lead.company],
                ["Designation", lead.designation],
                ["Phone", lead.phone],
                ["WhatsApp", lead.whatsapp],
                ["Email", lead.email],
                ["Brand", lead.brand],
                ["Website", lead.website ? <ExternalLink href={lead.website} /> : null],
                ["Instagram", lead.instagram ? <ExternalLink href={lead.instagram.startsWith("http") ? lead.instagram : `https://instagram.com/${lead.instagram.replace("@", "")}`} label={lead.instagram} /> : null],
                ["Industry", lead.industry],
              ]}
            />
          </Card>

          <Card title="Project & requirements">
            <Facts
              rows={[
                ["Collaboration type", collaborationTypeLabel(lead.collaborationType)],
                ["Campaign scope", campaignScopeLabel(lead.campaignScope)],
                ["Package", lead.package?.title],
                ["Project", lead.projectName],
                ["Location", lead.location],
                ["Shoot location", lead.shootLocation],
                ["Preferred date", lead.preferredDate],
                ["Timeline", lead.timeline],
                ["Deliverables", asStringArray(lead.deliverables).join(", ")],
                ["Goals", lead.goals],
                ["Budget", lead.budget],
              ]}
            />
            {lead.message ? (
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-stone">Message</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{lead.message}</p>
              </div>
            ) : null}
          </Card>

          {lead.attachments.length ? (
            <Card title="Attachments" description="Private files — only visible to signed-in admins.">
              <ul className="divide-y divide-line">
                {lead.attachments.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                    <span className="min-w-0 truncate">{a.filename}</span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="text-xs text-stone">{(a.size / 1024 / 1024).toFixed(1)} MB</span>
                      <a href={`/api/admin/attachments/${a.id}`} className="text-xs font-semibold underline underline-offset-4">
                        Download
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card title="Attribution" description="Where this lead came from.">
            <Facts
              rows={[
                ["UTM source", lead.utmSource],
                ["UTM medium", lead.utmMedium],
                ["UTM campaign", lead.utmCampaign],
                ["UTM content", lead.utmContent],
                ["UTM term", lead.utmTerm],
                ["Referrer", lead.referrer],
                ["Landing page", lead.landingPage],
                ["Submitted from", lead.sourcePage],
                ["Consent", lead.consent ? `Given ${formatDateTime(lead.consentAt)}` : "Not recorded"],
                ["Media kit downloads", lead.mediaKitEvents.length ? `${lead.mediaKitEvents.filter((m) => m.downloadedAt).length} of ${lead.mediaKitEvents.length} requests` : null],
              ]}
            />
          </Card>

          <Card title="Activity">
            <form action={addLeadNote.bind(null, lead.id)} className="mb-6">
              <label htmlFor="note" className="sr-only">
                Add note
              </label>
              <textarea id="note" name="body" rows={3} placeholder="Add an internal note…" className="w-full border border-line p-3 text-sm outline-none focus:border-ink" required />
              <button className={`${adminButton.primary} mt-2`}>Add note</button>
            </form>
            <ol className="relative space-y-5 border-l border-line pl-5">
              {timeline.map((t) => (
                <li key={t.id} className="relative">
                  <span className={`absolute -left-[25px] top-1.5 size-2.5 rounded-full ${t.kind === "note" ? "bg-bronze" : t.kind === "status" ? "bg-ink" : "bg-line"}`} aria-hidden />
                  <p className="text-sm font-medium">{t.title}</p>
                  {t.body ? <p className="mt-1 whitespace-pre-line text-sm text-ink/80">{t.body}</p> : null}
                  <p className="mt-0.5 text-xs text-stone">
                    {t.who} · {formatDateTime(t.at)}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Status">
            <form action={updateLeadStatus.bind(null, lead.id)} className="space-y-3">
              <select name="status" defaultValue={lead.status} className="h-10 w-full border border-line bg-paper px-2 text-sm" aria-label="Status">
                {LEAD_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <input name="note" placeholder="Optional note" className="h-10 w-full border border-line px-3 text-sm" aria-label="Status note" />
              <button className={`${adminButton.primary} w-full`}>Update status</button>
            </form>
          </Card>

          <Card title="Follow-up & shoot">
            <form action={updateLeadSchedule.bind(null, lead.id)} className="space-y-3">
              <label className="block text-xs font-semibold">
                Follow-up date
                <input type="date" name="followUpAt" defaultValue={dateInput(lead.followUpAt)} className="mt-1 h-10 w-full border border-line px-3 text-sm font-normal" />
              </label>
              <label className="block text-xs font-semibold">
                Shoot date
                <input type="date" name="shootDate" defaultValue={dateInput(lead.shootDate)} className="mt-1 h-10 w-full border border-line px-3 text-sm font-normal" />
              </label>
              <button className={`${adminButton.secondary} w-full`}>Save dates</button>
            </form>
          </Card>

          <Card title="Assigned to">
            <form action={assignLead.bind(null, lead.id)} className="space-y-3">
              <select name="assignedToId" defaultValue={lead.assignedTo?.id ?? ""} className="h-10 w-full border border-line bg-paper px-2 text-sm" aria-label="Assignee">
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                    {u.id === user.id ? " (you)" : ""}
                  </option>
                ))}
              </select>
              <button className={`${adminButton.secondary} w-full`}>Save owner</button>
            </form>
          </Card>

          <Card title="Housekeeping">
            <div className="space-y-2">
              <form action={toggleLeadSpam.bind(null, lead.id)}>
                <button className={`${adminButton.secondary} w-full`}>{lead.isSpam ? "Not spam" : "Mark as spam"}</button>
              </form>
              {can(user.role, "settings") ? (
                <form action={deleteLead.bind(null, lead.id)}>
                  <ConfirmSubmit message={`Permanently delete ${lead.name}'s lead and attachments? This cannot be undone.`} className={`${adminButton.danger} w-full`}>
                    Delete lead
                  </ConfirmSubmit>
                </form>
              ) : null}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  const filled = rows.filter(([, v]) => v);
  if (!filled.length) return <p className="text-sm text-stone">Nothing provided.</p>;
  return (
    <dl className="grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-[11rem_1fr]">
      {filled.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-stone">{k}</dt>
          <dd className="break-words">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function ExternalLink({ href, label }: { href: string; label?: string }) {
  const url = href.startsWith("http") ? href : `https://${href}`;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-4">
      {label ?? href}
    </a>
  );
}
