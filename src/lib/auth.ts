import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { SESSION_COOKIE, SESSION_DAYS } from "./session-cookie";

export type Role = "SUPER_ADMIN" | "ADMIN" | "SALES" | "CONTENT";
export type Area = "leads" | "content" | "commercial" | "settings" | "users";

const ACCESS: Record<Role, Area[]> = {
  SUPER_ADMIN: ["leads", "content", "commercial", "settings", "users"],
  ADMIN: ["leads", "content", "commercial", "settings"],
  SALES: ["leads", "commercial"],
  CONTENT: ["content"],
};

export function can(role: string, area: Area) {
  return ACCESS[role as Role]?.includes(area) ?? false;
}

export const hashPassword = (password: string) => bcrypt.hash(password, 12);

let dummyHash: string | null = null;
export async function verifyPassword(password: string, hash: string | null | undefined) {
  if (!hash) {
    // Spend comparable time for unknown accounts to avoid user enumeration by timing.
    dummyHash ??= await bcrypt.hash("dummy-password-for-timing", 12);
    await bcrypt.compare(password, dummyHash);
    return false;
  }
  return bcrypt.compare(password, hash);
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  const h = await headers();

  await db.session.create({
    data: {
      tokenHash: sha256(token),
      userId,
      expiresAt,
      ip: (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "").slice(0, 64) || null,
      userAgent: h.get("user-agent")?.slice(0, 300) ?? null,
    },
  });
  await db.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export const getSessionUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: { select: { id: true, email: true, name: true, role: true, isActive: true } } },
  });
  if (!session || session.expiresAt < new Date() || !session.user.isActive) return null;
  return session.user;
});

export type SessionUser = NonNullable<Awaited<ReturnType<typeof getSessionUser>>>;

/** Use in admin pages, layouts and every admin server action. */
export async function requireUser(area?: Area): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (area && !can(user.role, area)) redirect("/admin?denied=1");
  return user;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
  store.delete(SESSION_COOKIE);
}

export async function purgeExpiredSessions() {
  await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } }).catch(() => {});
}
