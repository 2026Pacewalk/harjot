import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldInput } from "@/components/admin/field-input";
import { ConfirmSubmit } from "@/components/admin/lead-contact";
import { RecordForm } from "@/components/admin/record-form";
import { AdminPageHeader, Badge, Card, Flash, adminButton } from "@/components/admin/ui";
import { toFormValues } from "@/lib/admin/form-data";
import { PROJECT_FIELDS } from "@/lib/admin/project-fields";
import { resolveFieldOptions } from "@/lib/admin/resources";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { addProjectMedia, deleteProject, deleteProjectMedia, saveProject, updateProjectMedia } from "../../../actions/projects";

export default async function ProjectEditPage({ params, searchParams }: PageProps<"/admin/projects/[id]">) {
  await requireUser("content");
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";

  const project = isNew
    ? null
    : await db.project.findUnique({
        where: { id },
        include: {
          categories: { select: { id: true } },
          media: { orderBy: { sortOrder: "asc" } },
          videos: { orderBy: { sortOrder: "asc" } },
          results: true,
          testimonials: true,
        },
      });
  if (!isNew && !project) notFound();

  const fields = await resolveFieldOptions(PROJECT_FIELDS);
  const values = project
    ? { ...toFormValues(project as unknown as Record<string, unknown>, fields), categories: project.categories.map((c) => c.id) }
    : { ...toFormValues(null, fields), harjotFeatured: true, approvalStatus: "draft", year: new Date().getFullYear() };

  return (
    <>
      <AdminPageHeader
        back={{ href: "/admin/projects", label: "Projects" }}
        title={project?.title ?? "New project"}
        description={project ? `/projects/${project.slug}` : "Save the basics first, then add gallery images and link videos."}
        actions={
          project ? (
            <>
              {project.isPublished ? (
                <a href={`/projects/${project.slug}`} target="_blank" className={adminButton.secondary}>
                  View live ↗
                </a>
              ) : null}
              <form action={deleteProject.bind(null, project.id)}>
                <ConfirmSubmit message="Delete this project and its gallery? Linked videos are kept but unlinked." className={adminButton.danger}>
                  Delete
                </ConfirmSubmit>
              </form>
            </>
          ) : null
        }
      />
      <Flash saved={Boolean(sp.saved)} />

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <RecordForm fields={fields} values={values} action={saveProject.bind(null, project?.id ?? null)} submitLabel={project ? "Save project" : "Create project"} />
        </Card>

        {project ? (
          <div className="space-y-6">
            <Card title="Videos" description="Landscape videos become the hero film; vertical ones show as reels." actions={<Link href="/admin/videos/new" className="text-xs font-semibold underline underline-offset-4">+ Add</Link>}>
              {project.videos.length ? (
                <ul className="divide-y divide-line text-sm">
                  {project.videos.map((v) => (
                    <li key={v.id} className="flex items-center justify-between gap-3 py-2">
                      <Link href={`/admin/videos/${v.id}`} className="truncate hover:underline">
                        {v.title}
                      </Link>
                      <Badge>{v.orientation}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-stone">No videos linked. Create a video and choose this project under “Linked project”.</p>
              )}
            </Card>

            <Card title="Results & testimonial">
              <p className="text-sm text-stone">
                {project.results.length} results · {project.testimonials.length} testimonials linked.
              </p>
              <div className="mt-3 flex gap-3 text-xs font-semibold">
                <Link href="/admin/results/new" className="underline underline-offset-4">
                  + Verified result
                </Link>
                <Link href="/admin/testimonials/new" className="underline underline-offset-4">
                  + Testimonial
                </Link>
              </div>
            </Card>

            <Card title="Gallery & behind the scenes">
              <form action={addProjectMedia.bind(null, project.id)} className="space-y-3 border-b border-line pb-5">
                <FieldInput field={{ name: "url", label: "Image", type: "image", required: true }} value="" />
                <div className="grid grid-cols-2 gap-2">
                  <select name="kind" className="h-10 border border-line bg-paper px-2 text-sm" aria-label="Section">
                    <option value="gallery">Gallery</option>
                    <option value="bts">Behind the scenes</option>
                  </select>
                  <input name="alt" placeholder="Alt text" className="h-10 border border-line px-2 text-sm" />
                </div>
                <input name="caption" placeholder="Caption (optional)" className="h-10 w-full border border-line px-2 text-sm" />
                <button className={adminButton.primary}>Add image</button>
              </form>

              <ul className="mt-4 space-y-4">
                {project.media.map((m) => (
                  <li key={m.id} className="flex gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt={m.alt ?? ""} className="size-20 shrink-0 border border-line object-cover" loading="lazy" />
                    <div className="min-w-0 flex-1">
                      <form action={updateProjectMedia.bind(null, m.id)} className="grid gap-1.5">
                        <div className="flex gap-1.5">
                          <select name="kind" defaultValue={m.kind} className="h-8 border border-line bg-paper px-1 text-xs" aria-label="Section">
                            <option value="gallery">Gallery</option>
                            <option value="bts">BTS</option>
                          </select>
                          <input name="sortOrder" type="number" defaultValue={m.sortOrder} className="h-8 w-16 border border-line px-1 text-xs" aria-label="Order" />
                        </div>
                        <input name="alt" defaultValue={m.alt ?? ""} placeholder="Alt text" className="h-8 border border-line px-2 text-xs" />
                        <input name="caption" defaultValue={m.caption ?? ""} placeholder="Caption" className="h-8 border border-line px-2 text-xs" />
                        <button className="justify-self-start text-xs font-semibold underline underline-offset-4">Save</button>
                      </form>
                      <form action={deleteProjectMedia.bind(null, m.id)} className="mt-1">
                        <ConfirmSubmit message="Remove this image from the project?" className="text-xs font-semibold text-danger">
                          Remove
                        </ConfirmSubmit>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        ) : null}
      </div>
    </>
  );
}
