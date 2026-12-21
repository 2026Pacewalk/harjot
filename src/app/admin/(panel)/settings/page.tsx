import { RecordForm } from "@/components/admin/record-form";
import { AdminPageHeader, Card } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { SETTINGS_GROUPS } from "@/lib/settings-schema";
import { saveSettingsGroup } from "../../actions/site";

export default async function SettingsPage() {
  await requireUser("settings");
  const settings = await getSettings();

  return (
    <>
      <AdminPageHeader title="Settings" description="Global contact details, WhatsApp, social links, disclaimers, notifications, analytics and SEO defaults." />
      <nav aria-label="Settings sections" className="mb-6 flex flex-wrap gap-2">
        {SETTINGS_GROUPS.map((g) => (
          <a key={g.key} href={`#${g.key}`} className="border border-line bg-paper px-3 py-1.5 text-xs font-medium hover:border-ink">
            {g.label}
          </a>
        ))}
      </nav>
      <div className="space-y-6">
        {SETTINGS_GROUPS.map((group) => (
          <div key={group.key} id={group.key} className="scroll-mt-6">
            <Card title={group.label} description={group.description}>
              <RecordForm
                fields={group.fields}
                values={settings[group.key] as Record<string, unknown>}
                action={saveSettingsGroup.bind(null, group.key)}
                submitLabel={`Save ${group.label.toLowerCase()}`}
              />
            </Card>
          </div>
        ))}
        <Card title="Environment" description="Configured on the server — not editable here.">
          <dl className="grid gap-2 text-sm sm:grid-cols-[14rem_1fr]">
            <dt className="text-stone">Site URL</dt>
            <dd>{process.env.NEXT_PUBLIC_SITE_URL || "Not set"}</dd>
            <dt className="text-stone">Email delivery (SMTP)</dt>
            <dd>{process.env.SMTP_HOST ? `Configured (${process.env.SMTP_HOST})` : "Not configured — emails are logged but not sent"}</dd>
            <dt className="text-stone">Bot protection (Turnstile)</dt>
            <dd>{process.env.TURNSTILE_SECRET_KEY ? "Enabled" : "Honeypot + timing + rate limiting only"}</dd>
            <dt className="text-stone">Database</dt>
            <dd>{(process.env.DATABASE_URL ?? "").startsWith("postgres") ? "PostgreSQL" : "SQLite (development)"}</dd>
          </dl>
        </Card>
      </div>
    </>
  );
}
