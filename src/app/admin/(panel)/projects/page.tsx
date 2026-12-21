import Link from "next/link";
import { AdminPageHeader, Badge, EmptyState, Flash, Td, Th, adminButton } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { APPROVAL_STATUSES } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export default async function ProjectsAdminPage({ searchParams }: PageProps<"/admin/projects">) {
  await requireUser("content");
  const sp = await searchParams;
  const projects = await db.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    include: { categories: { select: { name: true } }, _count: { select: { videos: true, media: true } } },
  });

  return (
    <>
      <AdminPageHeader
        title="Projects"
        description="Portfolio case studies at /projects/[slug]. Only publish client-approved work."
        actions={
          <Link href="/admin/projects/new" className={adminButton.primary}>
            + New project
          </Link>
        }
      />
      <Flash saved={Boolean(sp.saved)} message={sp.deleted ? "Project deleted." : undefined} />
      {projects.length ? (
        <div className="overflow-x-auto border border-line bg-paper">
          <table className="w-full min-w-[56rem]">
            <thead>
              <tr>
                <Th>Project</Th>
                <Th>Categories</Th>
                <Th>Approval</Th>
                <Th>Media</Th>
                <Th>Status</Th>
                <Th>Updated</Th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-ivory">
                  <Td>
                    <Link href={`/admin/projects/${p.id}`} className="font-semibold hover:underline">
                      {p.title}
                    </Link>
                    <span className="block text-xs text-stone">{[p.clientName, p.location].filter(Boolean).join(" · ")}</span>
                  </Td>
                  <Td className="text-xs text-stone">{p.categories.map((c) => c.name).join(", ") || "—"}</Td>
                  <Td>
                    <Badge>{APPROVAL_STATUSES.find((a) => a.value === p.approvalStatus)?.label ?? p.approvalStatus}</Badge>
                  </Td>
                  <Td className="text-xs text-stone">
                    {p._count.videos} videos · {p._count.media} images
                  </Td>
                  <Td>
                    <span className="flex flex-wrap gap-1">
                      {p.isPublished ? <Badge tone="positive">Published</Badge> : <Badge tone="muted">Draft</Badge>}
                      {p.isFeatured ? <Badge tone="accent">Featured</Badge> : null}
                      {p.isPlaceholder ? <Badge tone="warning">Sample</Badge> : null}
                    </span>
                  </Td>
                  <Td className="whitespace-nowrap text-xs text-stone">{formatDate(p.updatedAt)}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No projects yet"
          text="Portfolio sections stay hidden until a project is published."
          action={
            <Link href="/admin/projects/new" className={adminButton.primary}>
              Add the first project
            </Link>
          }
        />
      )}
    </>
  );
}
