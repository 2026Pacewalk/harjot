import "server-only";
import type { Prisma } from "@prisma/client";

export type LeadFilters = { q?: string; status?: string; type?: string; campaign?: string; source?: string; spam?: string; assigned?: string };

const isPostgres = (process.env.DATABASE_URL ?? "").startsWith("postgres");

export function readLeadFilters(sp: Record<string, string | string[] | undefined>): LeadFilters {
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).slice(0, 120) : undefined);
  return { q: pick("q"), status: pick("status"), type: pick("type"), campaign: pick("campaign"), source: pick("source"), spam: pick("spam"), assigned: pick("assigned") };
}

export function leadWhere(f: LeadFilters): Prisma.LeadWhereInput {
  const where: Prisma.LeadWhereInput = { isSpam: f.spam === "1" };
  if (f.status) where.status = f.status;
  if (f.type) where.type = f.type;
  if (f.campaign) where.utmCampaign = f.campaign;
  if (f.source) where.utmSource = f.source === "direct" ? null : f.source;
  if (f.assigned) where.assignedToId = f.assigned === "none" ? null : f.assigned;
  if (f.q?.trim()) {
    const q = f.q.trim();
    // SQLite LIKE is case-insensitive already; Postgres needs mode: "insensitive".
    const contains = (isPostgres ? { contains: q, mode: "insensitive" } : { contains: q }) as Prisma.StringFilter;
    where.OR = [
      { name: contains },
      { company: contains },
      { brand: contains },
      { email: contains },
      { phone: contains },
      { code: contains },
      { projectName: contains },
      { location: contains },
    ];
  }
  return where;
}

export function filtersToQuery(f: LeadFilters, overrides: Partial<LeadFilters & { page: string }> = {}) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...f, ...overrides })) if (v) params.set(k, v);
  const s = params.toString();
  return s ? `?${s}` : "";
}
