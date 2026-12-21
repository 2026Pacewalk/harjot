"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { can, requireUser } from "@/lib/auth";
import { LEAD_STATUS_VALUES, leadStatusLabel } from "@/lib/constants";
import { db } from "@/lib/db";
import { removeFile } from "@/lib/storage";

async function loadLead(id: string) {
  const lead = await db.lead.findUnique({ where: { id } });
  if (!lead) throw new Error("Lead not found");
  return lead;
}

const refresh = (id: string) => {
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
};

export async function updateLeadStatus(leadId: string, formData: FormData) {
  const user = await requireUser("leads");
  const lead = await loadLead(leadId);
  const status = String(formData.get("status") ?? "");
  const note = String(formData.get("note") ?? "").trim().slice(0, 1000) || null;
  if (!(LEAD_STATUS_VALUES as string[]).includes(status) || status === lead.status) {
    if (note) await db.leadNote.create({ data: { leadId, authorId: user.id, body: note } });
    refresh(leadId);
    return;
  }
  await db.$transaction([
    db.lead.update({ where: { id: leadId }, data: { status } }),
    db.leadStatusHistory.create({ data: { leadId, fromStatus: lead.status, toStatus: status, changedById: user.id, note } }),
  ]);
  refresh(leadId);
}

export async function addLeadNote(leadId: string, formData: FormData) {
  const user = await requireUser("leads");
  await loadLead(leadId);
  const body = String(formData.get("body") ?? "").trim().slice(0, 5000);
  if (!body) return;
  await db.leadNote.create({ data: { leadId, authorId: user.id, body } });
  refresh(leadId);
}

export async function updateLeadSchedule(leadId: string, formData: FormData) {
  const user = await requireUser("leads");
  await loadLead(leadId);
  const parse = (key: string) => {
    const v = String(formData.get(key) ?? "");
    const d = v ? new Date(`${v}T09:00:00`) : null;
    return d && !Number.isNaN(d.getTime()) ? d : null;
  };
  const followUpAt = parse("followUpAt");
  const shootDate = parse("shootDate");
  await db.lead.update({ where: { id: leadId }, data: { followUpAt, shootDate } });
  await db.leadActivity.create({
    data: {
      leadId,
      actorId: user.id,
      type: "follow_up",
      detail: [followUpAt ? `Follow-up ${followUpAt.toDateString()}` : "Follow-up cleared", shootDate ? `Shoot ${shootDate.toDateString()}` : null].filter(Boolean).join(" · "),
    },
  });
  refresh(leadId);
}

export async function assignLead(leadId: string, formData: FormData) {
  const user = await requireUser("leads");
  await loadLead(leadId);
  const assignedToId = String(formData.get("assignedToId") ?? "") || null;
  const assignee = assignedToId ? await db.user.findFirst({ where: { id: assignedToId, isActive: true } }) : null;
  await db.lead.update({ where: { id: leadId }, data: { assignedToId: assignee?.id ?? null } });
  await db.leadActivity.create({ data: { leadId, actorId: user.id, type: "assigned", detail: assignee ? `Assigned to ${assignee.name}` : "Unassigned" } });
  refresh(leadId);
}

export async function logLeadContact(leadId: string, channel: "call" | "whatsapp" | "email") {
  const user = await requireUser("leads");
  if (!["call", "whatsapp", "email"].includes(channel)) return;
  await db.leadActivity.create({ data: { leadId, actorId: user.id, type: channel, detail: `${channel === "call" ? "Called" : channel === "whatsapp" ? "Opened WhatsApp" : "Opened email"}` } });
  const lead = await loadLead(leadId);
  // Moving a brand-new lead forward the first time someone reaches out.
  if (lead.status === "new") {
    await db.$transaction([
      db.lead.update({ where: { id: leadId }, data: { status: "contacted" } }),
      db.leadStatusHistory.create({ data: { leadId, fromStatus: "new", toStatus: "contacted", changedById: user.id, note: `Auto: ${leadStatusLabel("contacted")} via ${channel}` } }),
    ]);
  }
  refresh(leadId);
}

export async function toggleLeadSpam(leadId: string) {
  const user = await requireUser("leads");
  const lead = await loadLead(leadId);
  await db.lead.update({ where: { id: leadId }, data: { isSpam: !lead.isSpam } });
  await db.leadActivity.create({ data: { leadId, actorId: user.id, type: "spam", detail: lead.isSpam ? "Marked as not spam" : "Marked as spam" } });
  refresh(leadId);
}

export async function deleteLead(leadId: string) {
  const user = await requireUser("leads");
  if (!can(user.role, "settings")) throw new Error("Only admins can delete leads");
  const attachments = await db.leadAttachment.findMany({ where: { leadId } });
  await db.lead.delete({ where: { id: leadId } });
  await Promise.all(attachments.map((a) => removeFile("private", a.storageKey)));
  revalidatePath("/admin/leads");
  redirect("/admin/leads?deleted=1");
}
