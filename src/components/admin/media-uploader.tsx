"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export function MediaUploader() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const log: string[] = [];
    for (const file of Array.from(files)) {
      log.push(`Uploading ${file.name}…`);
      setStatus([...log]);
      const body = new FormData();
      body.append("file", file);
      try {
        const res = await fetch("/api/admin/media", { method: "POST", body });
        const data = await res.json();
        log[log.length - 1] = res.ok && data.ok ? `✓ ${file.name}` : `✗ ${file.name}: ${data.message ?? "failed"}`;
      } catch {
        log[log.length - 1] = `✗ ${file.name}: network error`;
      }
      setStatus([...log]);
    }
    setBusy(false);
    router.refresh();
  };

  return (
    <div
      className="border border-dashed border-ink/25 bg-paper p-6 text-center"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void upload(e.dataTransfer.files);
      }}
    >
      <p className="text-sm font-medium">Drop images, videos or PDFs here</p>
      <p className="mt-1 text-xs text-stone">Images up to 12 MB · Videos up to 300 MB · PDFs up to 40 MB</p>
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="mt-4 min-h-10 bg-ink px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ivory disabled:opacity-50">
        {busy ? "Uploading…" : "Choose files"}
      </button>
      <input ref={input} type="file" multiple className="sr-only" accept="image/*,video/mp4,video/webm,video/quicktime,application/pdf" onChange={(e) => void upload(e.target.files)} />
      {status.length ? (
        <ul className="mt-4 space-y-1 text-left text-xs" role="status">
          {status.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function CopyUrl({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(url).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="text-xs font-semibold underline underline-offset-4"
    >
      {copied ? "Copied" : "Copy URL"}
    </button>
  );
}
