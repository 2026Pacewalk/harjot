"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { RecordFormState } from "@/components/admin/record-form";
import { destroySession, getSessionUser, hashPassword, requireUser, verifyPassword } from "@/lib/auth";
import { USER_ROLES } from "@/lib/constants";
import { db } from "@/lib/db";

const roleValues = USER_ROLES.map((r) => r.value) as [string, ...string[]];
const password = z.string().min(12, "Use at least 12 characters").max(200);

export async function createUser(_prev: RecordFormState, formData: FormData): Promise<RecordFormState> {
  await requireUser("users");
  const parsed = z
    .object({ name: z.string().trim().min(2, "Name is required").max(100), email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")), role: z.enum(roleValues), password })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }
  if (await db.user.findUnique({ where: { email: parsed.data.email } })) return { error: "A user with that email already exists.", fieldErrors: { email: "Already exists" } };

  await db.user.create({ data: { name: parsed.data.name, email: parsed.data.email, role: parsed.data.role, passwordHash: await hashPassword(parsed.data.password) } });
  revalidatePath("/admin/users");
  return { ok: true, message: `${parsed.data.name} can now sign in.` };
}

export async function updateUser(userId: string, formData: FormData) {
  const me = await requireUser("users");
  const role = String(formData.get("role") ?? "");
  const isActive = formData.get("isActive") === "true";
  if (!roleValues.includes(role)) return;

  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target) return;
  const removingSuperAdmin = target.role === "SUPER_ADMIN" && (role !== "SUPER_ADMIN" || !isActive);
  if (removingSuperAdmin) {
    const others = await db.user.count({ where: { role: "SUPER_ADMIN", isActive: true, id: { not: userId } } });
    if (others === 0) return; // never lock everyone out
  }
  if (userId === me.id && !isActive) return;

  await db.user.update({ where: { id: userId }, data: { role, isActive } });
  if (!isActive) await db.session.deleteMany({ where: { userId } });
  revalidatePath("/admin/users");
}

export async function resetUserPassword(userId: string, _prev: RecordFormState, formData: FormData): Promise<RecordFormState> {
  await requireUser("users");
  const parsed = password.safeParse(formData.get("password"));
  if (!parsed.success) return { error: parsed.error.issues[0].message, fieldErrors: { password: parsed.error.issues[0].message } };
  await db.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(parsed.data) } });
  await db.session.deleteMany({ where: { userId } });
  return { ok: true, message: "Password reset. The user has been signed out everywhere." };
}

export async function changeOwnPassword(_prev: RecordFormState, formData: FormData): Promise<RecordFormState> {
  const me = await getSessionUser();
  if (!me) return { error: "Please sign in again." };
  const user = await db.user.findUnique({ where: { id: me.id } });
  if (!user || !(await verifyPassword(String(formData.get("current") ?? ""), user.passwordHash))) {
    return { error: "Current password is incorrect.", fieldErrors: { current: "Incorrect" } };
  }
  const next = password.safeParse(formData.get("password"));
  if (!next.success) return { error: next.error.issues[0].message, fieldErrors: { password: next.error.issues[0].message } };
  if (next.data !== formData.get("confirm")) return { error: "Passwords don't match.", fieldErrors: { confirm: "Doesn't match" } };

  await db.user.update({ where: { id: me.id }, data: { passwordHash: await hashPassword(next.data) } });
  await db.session.deleteMany({ where: { userId: me.id } });
  await destroySession();
  return { ok: true, message: "Password changed. Please sign in again with your new password." };
}
