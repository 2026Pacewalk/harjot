import { notFound } from "next/navigation";
import { ConfirmSubmit } from "@/components/admin/lead-contact";
import { RecordForm } from "@/components/admin/record-form";
import { AdminPageHeader, Card, adminButton } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { CONTENT_SCHEMA, type ContentKey } from "@/lib/content-schema";
import { getContent } from "@/lib/data";
import { resetContentBlock, saveContentBlock } from "../../../actions/site";

const PREVIEW: Record<string, string> = {
  Home: "/",
  Collaborations: "/collaborations",
  "Commercial kit": "/commercial-kit",
  Harjot: "/harjot-singh-bains",
  Property1313: "/property1313",
  PACEWALK: "/pacewalk",
  "Agency partners": "/agency-partners",
  Contact: "/contact",
  Portfolio: "/portfolio",
  Legal: "/privacy",
};

export default async function ContentEditPage({ params }: PageProps<"/admin/content/[key]">) {
  await requireUser("content");
  const { key } = await params;
  const decoded = decodeURIComponent(key) as ContentKey;
  const schema = CONTENT_SCHEMA.find((s) => s.key === decoded);
  if (!schema) notFound();
  const values = (await getContent(decoded)) as Record<string, unknown>;

  return (
    <>
      <AdminPageHeader
        back={{ href: `/admin/content?page=${encodeURIComponent(schema.page)}`, label: "Page Content" }}
        title={schema.label}
        description={`${schema.page} · ${schema.key}`}
        actions={
          <>
            <a href={PREVIEW[schema.page] ?? "/"} target="_blank" className={adminButton.secondary}>
              View page ↗
            </a>
            <form action={resetContentBlock.bind(null, decoded)}>
              <ConfirmSubmit message="Restore the original default copy for this section? Your edits will be replaced." className={adminButton.ghost}>
                Restore defaults
              </ConfirmSubmit>
            </form>
          </>
        }
      />
      <Card>
        <RecordForm fields={schema.fields} values={values} action={saveContentBlock.bind(null, decoded)} columns={1} />
      </Card>
    </>
  );
}
