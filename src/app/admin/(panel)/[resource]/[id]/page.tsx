import { notFound } from "next/navigation";
import { ConfirmSubmit } from "@/components/admin/lead-contact";
import { RecordForm } from "@/components/admin/record-form";
import { AdminPageHeader, Card, adminButton } from "@/components/admin/ui";
import { toFormValues } from "@/lib/admin/form-data";
import { delegate, getResource, resolveFieldOptions } from "@/lib/admin/resources";
import { requireUser } from "@/lib/auth";
import { deleteResource, duplicateResource, saveResource } from "../../../actions/resources";

export default async function ResourceEditPage({ params, searchParams }: PageProps<"/admin/[resource]/[id]">) {
  const { resource, id } = await params;
  const config = getResource(resource);
  if (!config) notFound();
  await requireUser(config.area);
  const sp = await searchParams;

  const isNew = id === "new";
  const record = isNew ? null : await delegate(config.model).findUnique({ where: { id } });
  if (!isNew && !record) notFound();

  const fields = await resolveFieldOptions(config.fields);
  const defaults: Record<string, unknown> = isNew ? { isPublished: false, isVisible: true, isActive: true, isPublic: true, orientation: "vertical", sourceType: "upload", group: "general" } : {};
  const values = { ...toFormValues(record, fields), ...(isNew ? defaults : {}) };
  const title = isNew ? `New ${config.singular.toLowerCase()}` : String(record?.[config.titleField] ?? config.singular);

  return (
    <>
      <AdminPageHeader
        back={{ href: `/admin/${config.key}`, label: config.label }}
        title={title}
        description={config.description}
        actions={
          !isNew ? (
            <>
              {config.duplicable ? (
                <form action={duplicateResource.bind(null, config.key, id)}>
                  <button className={adminButton.secondary}>Duplicate</button>
                </form>
              ) : null}
              <form action={deleteResource.bind(null, config.key, id)}>
                <ConfirmSubmit message={`Delete this ${config.singular.toLowerCase()}? This cannot be undone.`} className={adminButton.danger}>
                  Delete
                </ConfirmSubmit>
              </form>
            </>
          ) : null
        }
      />
      {sp.duplicated ? <p className="mb-6 border-l-2 border-success bg-success/5 px-4 py-3 text-sm text-success">Duplicated. The copy is hidden until you publish it.</p> : null}
      {config.notice ? <p className="mb-6 border-l-2 border-bronze bg-mist px-4 py-3 text-sm text-ink/80">{config.notice}</p> : null}
      <Card>
        <RecordForm fields={fields} values={values} action={saveResource.bind(null, config.key, isNew ? null : id)} submitLabel={isNew ? `Create ${config.singular.toLowerCase()}` : "Save changes"} />
      </Card>
    </>
  );
}
