"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession, purgeExpiredSessions, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type LoginState = { error?: string; email?: string } | undefined;

const schema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
});

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const parsed = schema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) return { error: "Enter your email and password.", email };

  const ip = await clientIp();
  const [byIp, byAccount] = await Promise.all([rateLimit("login-ip", ip, 20, 900), rateLimit("login-account", email, 6, 900)]);
  if (!byIp.ok || !byAccount.ok) {
    return { error: "Too many sign-in attempts. Please wait 15 minutes and try again.", email };
  }

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const valid = await verifyPassword(parsed.data.password, user?.isActive ? user.passwordHash : null);
  if (!user || !valid) return { error: "Incorrect email or password.", email };

  await purgeExpiredSessions();
  await createSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
