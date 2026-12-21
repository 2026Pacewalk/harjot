import { RecordForm } from "@/components/admin/record-form";
import { AdminPageHeader, Badge, Card, adminButton } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { USER_ROLES } from "@/lib/constants";
import { db } from "@/lib/db";
import type { FieldDef } from "@/lib/fields";
import { formatDateTime } from "@/lib/utils";
import { createUser, resetUserPassword, updateUser } from "../../actions/users";

const NEW_USER: FieldDef[] = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "role", label: "Role", type: "select", options: USER_ROLES, required: true, help: "Admin: everything except users · Sales: leads & packages · Content: website content" },
  { name: "password", label: "Temporary password", type: "text", required: true, help: "At least 12 characters. Ask them to change it under My Account." },
];

export default async function UsersPage() {
  const me = await requireUser("users");
  const users = await db.user.findMany({ orderBy: [{ isActive: "desc" }, { name: "asc" }], include: { _count: { select: { assignedLeads: true } } } });

  return (
    <>
      <AdminPageHeader title="Users" description="Who can sign in to the admin, and what they can access." />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-3 xl:col-span-2">
          {users.map((u) => (
            <Card key={u.id}>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="font-semibold">
                    {u.name} {u.id === me.id ? <span className="text-xs font-normal text-stone">(you)</span> : null}
                  </p>
                  <p className="text-sm text-stone">{u.email}</p>
                  <p className="mt-1 text-xs text-stone">
                    Last sign-in: {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "never"} · {u._count.assignedLeads} assigned leads
                  </p>
                  {!u.isActive ? <Badge tone="danger" className="mt-2">Deactivated</Badge> : null}
                </div>
                <form action={updateUser.bind(null, u.id)} className="flex flex-wrap items-center gap-2">
                  <select name="role" defaultValue={u.role} className="h-9 border border-line bg-paper px-2 text-xs" aria-label={`Role for ${u.name}`}>
                    {USER_ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center gap-1.5 text-xs">
                    <input type="checkbox" name="isActive" value="true" defaultChecked={u.isActive} disabled={u.id === me.id} className="accent-[#111]" /> Active
                  </label>
                  {u.id === me.id ? <input type="hidden" name="isActive" value="true" /> : null}
                  <button className={adminButton.secondary}>Update</button>
                </form>
              </div>
              {u.id !== me.id ? (
                <details className="mt-4 border-t border-line pt-3">
                  <summary className="cursor-pointer text-xs font-semibold">Reset password</summary>
                  <div className="mt-3 max-w-md">
                    <RecordForm fields={[{ name: "password", label: "New password", type: "text", required: true }]} values={{}} action={resetUserPassword.bind(null, u.id)} submitLabel="Reset password" columns={1} />
                  </div>
                </details>
              ) : null}
            </Card>
          ))}
        </div>
        <Card title="Add user">
          <RecordForm fields={NEW_USER} values={{ role: "SALES" }} action={createUser} submitLabel="Create user" columns={1} />
        </Card>
      </div>
    </>
  );
}
