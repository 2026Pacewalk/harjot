import { revalidatePath } from "next/cache";
import { ConfirmSubmit } from "@/components/admin/lead-contact";
import { CopyUrl, MediaUploader } from "@/components/admin/media-uploader";
import { AdminPageHeader, EmptyState, adminButton } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { removeFile } from "@/lib/storage";
import { formatDate } from "@/lib/utils";

async function updateAsset(id: string, formData: FormData) {
  "use server";
  await requireUser("content");
  await db.mediaAsset.update({
    where: { id },
    data: {
      alt: String(formData.get("alt") ?? "").slice(0, 300) || null,
      title: String(formData.get("title") ?? "").slice(0, 200) || null,
      caption: String(formData.get("caption") ?? "").slice(0, 500) || null,
    },
  });
  revalidatePath("/admin/media");
}

async function deleteAsset(id: string) {
  "use server";
  await requireUser("content");
  const asset = await db.mediaAsset.findUnique({ where: { id } });
  if (!asset) return;
  await db.mediaAsset.delete({ where: { id } });
  await removeFile("public", asset.storageKey);
  revalidatePath("/admin/media");
}

export default async function MediaLibraryPage({ searchParams }: PageProps<"/admin/media">) {
  await requireUser("content");
  const sp = await searchParams;
  const kind = typeof sp.kind === "string" ? sp.kind : undefined;
  const assets = await db.mediaAsset.findMany({ where: kind ? { kind } : undefined, orderBy: { createdAt: "desc" }, take: 200 });

  return (
    <>
      <AdminPageHeader title="Media Library" description="Images, thumbnails, videos, PDFs and logos. Copy a URL into any image or video field." />
      <MediaUploader />

      <nav className="mb-4 mt-8 flex gap-2 text-xs" aria-label="Filter media">
        {[undefined, "image", "video", "pdf", "logo"].map((k) => (
          <a key={k ?? "all"} href={k ? `/admin/media?kind=${k}` : "/admin/media"} className={kind === k ? adminButton.primary : adminButton.secondary}>
            {k ? `${k}s` : "All"}
          </a>
        ))}
      </nav>

      {assets.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {assets.map((a) => (
            <li key={a.id} className="border border-line bg-paper">
              <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-mist">
                {a.kind === "image" || a.kind === "logo" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.url} alt={a.alt ?? ""} loading="lazy" className="size-full object-cover" />
                ) : a.kind === "video" ? (
                  <video src={a.url} preload="metadata" muted className="size-full object-cover" />
                ) : (
                  <span className="font-display text-3xl">PDF</span>
                )}
              </div>
              <div className="space-y-2 p-3">
                <p className="truncate text-xs font-semibold" title={a.filename}>
                  {a.filename}
                </p>
                <p className="text-[0.68rem] text-stone">
                  {(a.size / 1024 / 1024).toFixed(1)} MB · {formatDate(a.createdAt)}
                </p>
                <div className="flex items-center justify-between">
                  <CopyUrl url={a.url} />
                  <form action={deleteAsset.bind(null, a.id)}>
                    <ConfirmSubmit message="Delete this file? Pages still using it will show a broken image." className="text-xs font-semibold text-danger">
                      Delete
                    </ConfirmSubmit>
                  </form>
                </div>
                <details className="text-xs">
                  <summary className="cursor-pointer font-semibold">Alt text & caption</summary>
                  <form action={updateAsset.bind(null, a.id)} className="mt-2 space-y-2">
                    <input name="alt" defaultValue={a.alt ?? ""} placeholder="Alt text (describe the image)" className="h-9 w-full border border-line px-2" />
                    <input name="title" defaultValue={a.title ?? ""} placeholder="Title" className="h-9 w-full border border-line px-2" />
                    <input name="caption" defaultValue={a.caption ?? ""} placeholder="Caption" className="h-9 w-full border border-line px-2" />
                    <button className={adminButton.secondary}>Save</button>
                  </form>
                </details>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No media yet" text="Upload the showreel poster, project photography, reel thumbnails and logos." />
      )}
    </>
  );
}
