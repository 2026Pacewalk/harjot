import { AdminPageHeader, Card } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { USER_ROLES } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { PasswordForm } from "./password-form";

export default async function AccountPage() {
  const user = await requireUser();
  const sessions = await db.session.findMany({ where: { userId: user.id, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });

  return (
    <>
      <AdminPageHeader title="My Account" description={`${user.name} · ${user.email} · ${USER_ROLES.find((r) => r.value === user.role)?.label}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Change password" description="Changing your password signs you out of every device.">
          <PasswordForm />
        </Card>
        <Card title="Active sessions">
          <ul className="divide-y divide-line text-sm">
            {sessions.map((s) => (
              <li key={s.id} className="py-2.5">
                <p className="truncate">{s.userAgent ?? "Unknown device"}</p>
                <p className="text-xs text-stone">
                  Signed in {formatDateTime(s.createdAt)} · expires {formatDateTime(s.expiresAt)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
