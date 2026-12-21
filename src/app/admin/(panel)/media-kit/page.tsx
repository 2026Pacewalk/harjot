import Link from "next/link";
import { revalidatePath } from "next/cache";
import { PdfUpload } from "@/components/admin/pdf-upload";
import { AdminPageHeader, Badge, Card, Td, Th, adminButton } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { db } from "@/lib/db";
import { statFile } from "@/lib/storage";
import { formatDateTime } from "@/lib/utils";

async function saveMediaKitOptions(formData: FormData) {
  "use server";
  await requireUser("commercial");
  const settings = await getSettings();
  const value = {
    ...settings.mediaKit,
    enabled: formData.get("enabled") === "true",
    gateEnabled: formData.get("gateEnabled") === "true",
    fileName: String(formData.get("fileName") ?? "").trim().slice(0, 120) || settings.mediaKit.fileName,
    lastUpdatedLabel: String(formData.get("lastUpdatedLabel") ?? "").trim().slice(0, 120),
  };
  await db.setting.upsert({ where: { key: "mediaKit" }, create: { key: "mediaKit", value }, update: { value } });
  revalidatePath("/", "layout");
}

export default async function MediaKitAdminPage() {
  await requireUser("commercial");
  const settings = await getSettings();
  const mk = settings.mediaKit;
  const [stat, downloads, total, completed] = await Promise.all([
    mk.fileKey ? statFile("private", mk.fileKey) : null,
    db.mediaKitDownload.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { lead: { select: { id: true, code: true } } } }),
    db.mediaKitDownload.count(),
    db.mediaKitDownload.count({ where: { downloadedAt: { not: null } } }),
  ]);

  return (
    <>
      <AdminPageHeader title="Media Kit" description="Upload the PDF, choose whether a short form is required, and see who requested it." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="PDF" description="Stored privately. Visitors only receive a time-limited download link after the form.">
          <p className="mb-4 text-sm">
            {stat ? (
              <>
                <Badge tone="positive">Uploaded</Badge> <span className="text-stone">{(stat.size / 1024 / 1024).toFixed(1)} MB · {mk.lastUpdatedLabel}</span>
              </>
            ) : (
              <Badge tone="danger">No PDF uploaded</Badge>
            )}
          </p>
          <PdfUpload />
          {!stat ? <p className="mt-3 text-xs text-stone">Until a PDF is uploaded, requests are still captured as leads and the visitor is told the team will share the kit directly.</p> : null}
        </Card>

        <Card title="Options">
          <form action={saveMediaKitOptions} className="space-y-4 text-sm">
            <label className="flex items-center gap-3">
              <input type="checkbox" name="enabled" value="true" defaultChecked={mk.enabled} className="size-4 accent-[#111]" /> Media kit available on the website
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" name="gateEnabled" value="true" defaultChecked={mk.gateEnabled} className="size-4 accent-[#111]" /> Require the lead form before download (recommended)
            </label>
            <label className="block text-xs font-semibold">
              Download file name
              <input name="fileName" defaultValue={mk.fileName} className="mt-1 h-10 w-full border border-line px-3 text-sm font-normal" />
            </label>
            <label className="block text-xs font-semibold">
              “Last updated” label
              <input name="lastUpdatedLabel" defaultValue={mk.lastUpdatedLabel} placeholder="Updated September 2026" className="mt-1 h-10 w-full border border-line px-3 text-sm font-normal" />
            </label>
            <button className={adminButton.primary}>Save options</button>
          </form>
        </Card>
      </div>

      <Card title="Requests & downloads" description={`${total} requests · ${completed} completed downloads`} className="mt-6">
        {downloads.length ? (
          <div className="-m-5 overflow-x-auto">
            <table className="w-full min-w-[56rem]">
              <thead>
                <tr>
                  <Th>Requested</Th>
                  <Th>Name</Th>
                  <Th>Company</Th>
                  <Th>Contact</Th>
                  <Th>Campaign</Th>
                  <Th>Downloaded</Th>
                  <Th>Lead</Th>
                </tr>
              </thead>
              <tbody>
                {downloads.map((d) => (
                  <tr key={d.id}>
                    <Td className="whitespace-nowrap text-xs text-stone">{formatDateTime(d.createdAt)}</Td>
                    <Td>{d.name ?? <span className="text-stone">Anonymous</span>}</Td>
                    <Td>
                      {d.company}
                      {d.designation ? <span className="block text-xs text-stone">{d.designation}</span> : null}
                    </Td>
                    <Td className="text-xs">
                      {d.email}
                      <span className="block text-stone">{d.phone}</span>
                    </Td>
                    <Td className="text-xs text-stone">{[d.utmSource, d.utmMedium, d.utmCampaign].filter(Boolean).join(" / ") || "Direct"}</Td>
                    <Td className="text-xs">{d.downloadedAt ? formatDateTime(d.downloadedAt) : <span className="text-stone">—</span>}</Td>
                    <Td className="text-xs">
                      {d.lead ? (
                        <Link href={`/admin/leads/${d.lead.id}`} className="font-mono underline underline-offset-4">
                          {d.lead.code}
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
          <p className="text-sm text-stone">No requests yet.</p>
        )}
      </Card>
    </>
  );
}
