import Link from "next/link";
import { AdminPageHeader, Badge, EmptyState, Td, Th } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";

export default async function EmailLogPage() {
  await requireUser("settings");
  const emails = await db.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { lead: { select: { id: true, code: true } } } });

  return (
    <>
      <AdminPageHeader
        title="Email Log"
        description={
          process.env.SMTP_HOST
            ? `Sending through ${process.env.SMTP_HOST}.`
            : "SMTP is not configured, so notifications are recorded here but not delivered. Set SMTP_HOST, SMTP_USER, SMTP_PASS and SMTP_FROM on the server."
        }
      />
      {emails.length ? (
        <div className="overflow-x-auto border border-line bg-paper">
          <table className="w-full min-w-[48rem]">
            <thead>
              <tr>
                <Th>Sent</Th>
                <Th>Status</Th>
                <Th>To</Th>
                <Th>Subject</Th>
                <Th>Lead</Th>
              </tr>
            </thead>
            <tbody>
              {emails.map((e) => (
                <tr key={e.id}>
                  <Td className="whitespace-nowrap text-xs text-stone">{formatDateTime(e.createdAt)}</Td>
                  <Td>
                    <Badge tone={e.status === "sent" ? "positive" : e.status === "failed" ? "danger" : "muted"}>{e.status}</Badge>
                    {e.error ? <span className="mt-1 block max-w-xs text-xs text-stone">{e.error}</span> : null}
                  </Td>
                  <Td className="text-xs">{e.to}</Td>
                  <Td className="text-sm">{e.subject}</Td>
                  <Td className="text-xs">
                    {e.lead ? (
                      <Link href={`/admin/leads/${e.lead.id}`} className="font-mono underline underline-offset-4">
                        {e.lead.code}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No emails yet" text="Lead notifications and visitor acknowledgements will be listed here." />
      )}
    </>
  );
}
