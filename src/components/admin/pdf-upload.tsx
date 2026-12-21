"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminButton } from "./ui";

export function PdfUpload() {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
      onSubmit={async (e) => {
        e.preventDefault();
        const body = new FormData(e.currentTarget);
        setBusy(true);
        setStatus("Uploading…");
        try {
          const res = await fetch("/api/admin/media-kit", { method: "POST", body });
          const data = await res.json();
          setStatus(res.ok && data.ok ? "Media kit updated." : (data.message ?? "Upload failed."));
          if (res.ok) router.refresh();
        } catch {
          setStatus("Network error — try again.");
        }
        setBusy(false);
      }}
    >
      <input type="file" name="file" accept="application/pdf" required className="text-sm file:mr-3 file:border file:border-ink/20 file:bg-paper file:px-3 file:py-2 file:text-xs file:font-semibold" />
      <button disabled={busy} className={adminButton.primary}>
        {busy ? "Uploading…" : "Upload PDF"}
      </button>
      {status ? (
        <span role="status" className="text-sm text-stone">
          {status}
        </span>
      ) : null}
    </form>
  );
}
