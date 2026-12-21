// End-to-end smoke test against a running server.
//   npm run dev            (in another terminal)
//   npm run qa:smoke
//
// Creates a temporary admin session (no password needed), exercises public pages,
// lead APIs, security guards and every admin screen, then removes everything it created.

import { createHash, randomBytes } from "node:crypto";
import { rm } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const BASE = (process.env.SMOKE_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const COOKIE_NAME = process.env.NODE_ENV === "production" ? "__Host-p13_admin" : "p13_admin";
const TEST_EMAIL = "qa-smoke@example.com";
const db = new PrismaClient();
const results = [];

const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
};

async function get(pathname, init = {}) {
  const res = await fetch(`${BASE}${pathname}`, { redirect: "manual", ...init });
  const type = res.headers.get("content-type") ?? "";
  const body = type.includes("text") || type.includes("json") || type.includes("xml") ? await res.text() : "";
  return { res, body };
}

const json = (body, headers = {}) => ({ method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
const started = () => Date.now() - 10_000;

async function main() {
  if (BASE.includes("localhost")) await db.rateLimit.deleteMany({});

  // ── Public pages ─────────────────────────────────────────
  const pages = [
    "/",
    "/portfolio",
    "/portfolio?category=architecture",
    "/harjot-singh-bains",
    "/property1313",
    "/collaborations",
    "/commercial-kit",
    "/pacewalk",
    "/agency-partners",
    "/collaborate",
    "/collaborate/architects",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/thank-you?id=P13-260915-ABCD",
  ];
  const sample = await db.project.findFirst({ where: { isPublished: true } });
  if (sample) pages.push(`/projects/${sample.slug}`);

  for (const p of pages) {
    const { res, body } = await get(p);
    check(`GET ${p}`, res.status === 200 && !body.includes("__next_error__"), String(res.status));
  }

  const notFound = await get("/this-page-does-not-exist");
  check("Unknown route returns 404", notFound.res.status === 404, String(notFound.res.status));

  const sitemap = await get("/sitemap.xml");
  check("sitemap.xml", sitemap.res.status === 200 && sitemap.body.includes("<urlset"));
  const robots = await get("/robots.txt");
  check("robots.txt disallows /admin", robots.body.includes("Disallow: /admin"));
  const og = await get("/og?title=Smoke%20test");
  check("OG image renders", og.res.status === 200 && (og.res.headers.get("content-type") ?? "").includes("image/png"));

  const home = await get("/");
  check("Home has canonical + OG tags", home.body.includes('rel="canonical"') && home.body.includes('property="og:title"'));
  check("Home has JSON-LD", home.body.includes("application/ld+json"));
  check("Security headers present", home.res.headers.get("x-content-type-options") === "nosniff" && Boolean(home.res.headers.get("x-frame-options")));

  // ── Guards ───────────────────────────────────────────────
  const adminNoAuth = await get("/admin");
  check("/admin redirects without session", [307, 308].includes(adminNoAuth.res.status) && (adminNoAuth.res.headers.get("location") ?? "").includes("/admin/login"));
  const exportNoAuth = await get("/api/admin/leads/export");
  check("Lead export requires auth", exportNoAuth.res.status === 401, String(exportNoAuth.res.status));
  const uploadNoAuth = await get("/api/admin/media", { method: "POST" });
  check("Media upload requires auth", uploadNoAuth.res.status === 401, String(uploadNoAuth.res.status));

  // ── Lead APIs ────────────────────────────────────────────
  const commercial = { name: "QA Smoke", company: "Smoke Test Co", phone: "+91 98765 43210", email: TEST_EMAIL, consent: true, startedAt: started(), packageSlug: "project-showcase", budget: "Prefer to discuss" };

  const c1 = await get("/api/leads/commercial", json(commercial));
  const c1Body = JSON.parse(c1.body || "{}");
  check("Commercial request accepted", c1.res.status === 200 && /^P13-\d{6}-/.test(c1Body.code ?? ""), c1Body.code);

  const c2 = await get("/api/leads/commercial", json(commercial));
  check("Double submission returns same enquiry ID", JSON.parse(c2.body || "{}").code === c1Body.code);

  const invalid = await get("/api/leads/commercial", json({ name: "", phone: "12", email: "nope", consent: false, startedAt: started() }));
  const invalidBody = JSON.parse(invalid.body || "{}");
  check("Invalid commercial request rejected with field errors", invalid.res.status === 422 && invalidBody.errors?.phone && invalidBody.errors?.email);

  const before = await db.lead.count();
  const honeypot = await get("/api/leads/commercial", json({ ...commercial, email: "qa-smoke-bot@example.com", company_website: "http://spam" }));
  check("Honeypot submission silently discarded", honeypot.res.status === 200 && (await db.lead.count()) === before);

  const tooFast = await get("/api/leads/commercial", json({ ...commercial, email: "qa-smoke-fast@example.com", startedAt: Date.now() }));
  check("Instant (bot-speed) submission silently discarded", tooFast.res.status === 200 && JSON.parse(tooFast.body).code === "P13-RECEIVED");

  const crossOrigin = await get("/api/leads/commercial", json({ ...commercial, email: "qa-smoke-xo@example.com" }, { Origin: "https://evil.example" }));
  check("Cross-origin submission blocked", crossOrigin.res.status === 403, String(crossOrigin.res.status));

  const collab = {
    name: "QA Smoke",
    company: "Smoke Test Co",
    phone: "+91 98765 43210",
    email: "qa-smoke-collab@example.com",
    industry: "Architect",
    collaborationType: "project_showcase",
    location: "Mohali",
    budget: "Prefer to discuss",
    description: "Automated smoke test submission. Safe to ignore.",
    deliverables: ["Instagram Reel(s)"],
    goals: ["Brand awareness"],
    consent: true,
    startedAt: started(),
  };
  const pdf = new Blob([Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF")], { type: "application/pdf" });
  const fd = new FormData();
  fd.append("payload", JSON.stringify(collab));
  fd.append("files", pdf, "brand-deck.pdf");
  const collabRes = await get("/api/leads/collaboration", { method: "POST", body: fd });
  const collabBody = JSON.parse(collabRes.body || "{}");
  const collabLead = collabBody.code ? await db.lead.findUnique({ where: { code: collabBody.code }, include: { attachments: true, statusHistory: true } }) : null;
  check("Collaboration request with PDF accepted", collabRes.res.status === 200 && collabLead?.attachments.length === 1, collabBody.code);
  check("Lead has initial status history", (collabLead?.statusHistory.length ?? 0) >= 1);

  const fake = new FormData();
  fake.append("payload", JSON.stringify({ ...collab, email: "qa-smoke-exe@example.com" }));
  fake.append("files", new Blob([Buffer.from("MZ\x90\x00 not a pdf")], { type: "application/pdf" }), "invoice.pdf");
  const fakeRes = await get("/api/leads/collaboration", { method: "POST", body: fake });
  check("Disguised executable upload rejected", fakeRes.res.status === 415, String(fakeRes.res.status));

  const mk = await get("/api/leads/media-kit", json({ name: "QA Smoke", company: "Smoke Test Co", phone: "+91 98765 43210", email: "qa-smoke-mk@example.com", consent: true, startedAt: started() }));
  check("Media kit request creates lead", mk.res.status === 200 && JSON.parse(mk.body || "{}").ok === true);

  const trackRes = await get("/api/track", json({ type: "whatsapp_click", path: "/", label: "smoke" }));
  check("Conversion beacon accepted", trackRes.res.status === 204);

  // ── Admin (temporary session) ────────────────────────────
  const admin = await db.user.findFirst({ where: { role: "SUPER_ADMIN", isActive: true } });
  if (!admin) throw new Error("No super admin — run npm run db:seed");
  const token = randomBytes(32).toString("base64url");
  const session = await db.session.create({ data: { userId: admin.id, tokenHash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 600_000), userAgent: "smoke-test" } });
  const auth = { headers: { Cookie: `${COOKIE_NAME}=${token}` } };

  try {
    const [project, pkg, video, lead] = await Promise.all([db.project.findFirst(), db.commercialPackage.findFirst(), db.video.findFirst(), db.lead.findFirst({ where: { email: "qa-smoke-collab@example.com" } })]);
    const adminPages = [
      "/admin",
      "/admin/leads",
      "/admin/leads?status=new&q=smoke",
      lead && `/admin/leads/${lead.id}`,
      "/admin/projects",
      "/admin/projects/new",
      project && `/admin/projects/${project.id}`,
      "/admin/videos",
      "/admin/videos/new",
      video && `/admin/videos/${video.id}`,
      "/admin/packages",
      pkg && `/admin/packages/${pkg.id}`,
      "/admin/categories",
      "/admin/industries",
      "/admin/landing-pages",
      "/admin/statistics/new",
      "/admin/results",
      "/admin/testimonials/new",
      "/admin/brands",
      "/admin/faqs",
      "/admin/profiles/harjot",
      "/admin/profiles/pacewalk",
      "/admin/content",
      "/admin/content/home.hero",
      "/admin/content/formats",
      "/admin/settings",
      "/admin/seo",
      "/admin/media",
      "/admin/media-kit",
      "/admin/users",
      "/admin/account",
      "/admin/email-log",
    ].filter(Boolean);

    for (const p of adminPages) {
      const { res, body } = await get(p, auth);
      check(`ADMIN ${p}`, res.status === 200 && !body.includes("__next_error__"), String(res.status));
    }

    const unknown = await get("/admin/not-a-section", auth);
    check("Unknown admin section returns 404", unknown.res.status === 404, String(unknown.res.status));

    const csv = await get("/api/admin/leads/export?q=smoke", auth);
    check("CSV export", csv.res.status === 200 && csv.body.includes("Lead ID"));

    if (collabLead?.attachments[0]) {
      const att = await fetch(`${BASE}/api/admin/attachments/${collabLead.attachments[0].id}`, auth);
      check("Private attachment download (admin)", att.status === 200 && (att.headers.get("content-disposition") ?? "").includes("attachment"));
      const attAnon = await fetch(`${BASE}/api/admin/attachments/${collabLead.attachments[0].id}`);
      check("Private attachment blocked for public", attAnon.status === 401, String(attAnon.status));
    }
  } finally {
    await db.session.delete({ where: { id: session.id } }).catch(() => {});
  }

  // ── Cleanup ──────────────────────────────────────────────
  const testLeads = await db.lead.findMany({ where: { OR: [{ email: { startsWith: "qa-smoke" } }, { email: "qa-test@example.com" }] }, include: { attachments: true } });
  const storageRoot = path.resolve(process.env.STORAGE_DIR || "./storage", "private");
  for (const l of testLeads) for (const a of l.attachments) await rm(path.join(storageRoot, a.storageKey), { force: true });
  await db.mediaKitDownload.deleteMany({ where: { email: { startsWith: "qa-smoke" } } });
  await db.lead.deleteMany({ where: { id: { in: testLeads.map((l) => l.id) } } });
  await db.trackedEvent.deleteMany({ where: { label: "smoke" } });
  await db.emailLog.deleteMany({ where: { to: { contains: "qa-smoke" } } });

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed. Cleaned up ${testLeads.length} test lead(s).`);
  if (failed.length) process.exitCode = 1;
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
