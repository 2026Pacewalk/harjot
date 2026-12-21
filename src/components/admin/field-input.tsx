"use client";

import { useRef, useState } from "react";
import type { FieldDef } from "@/lib/fields";
import { cn } from "@/lib/utils";

const inputClass = "w-full border border-line bg-paper px-3 text-sm outline-none transition-colors focus:border-ink aria-[invalid=true]:border-danger";

type Props = { field: FieldDef; value: unknown; error?: string; namePrefix?: string };

export function FieldInput({ field, value, error }: Props) {
  const id = `field-${field.name}`;
  const describedBy = error ? `${id}-error` : field.help ? `${id}-help` : undefined;

  if (field.type === "section") {
    return (
      <div className="border-b border-line pb-2 pt-4 first:pt-0 md:col-span-2">
        <h3 className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-bronze-ink">{field.label}</h3>
        {field.help ? <p className="mt-1 text-xs text-stone">{field.help}</p> : null}
      </div>
    );
  }

  if (field.type === "boolean") {
    return (
      <div className={cn(field.wide && "md:col-span-2")}>
        <label className="flex min-h-10 cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" name={field.name} value="true" defaultChecked={Boolean(value)} className="mt-0.5 size-4 accent-[#111]" aria-describedby={describedBy} />
          <span>
            <span className="font-medium">{field.label}</span>
            {field.help ? (
              <span id={`${id}-help`} className="block text-xs text-stone">
                {field.help}
              </span>
            ) : null}
          </span>
        </label>
        {error ? <FieldError id={id} error={error} /> : null}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-1.5", (field.wide || field.type === "items" || field.type === "multiselect") && "md:col-span-2")}>
      <label htmlFor={id} className="text-xs font-semibold">
        {field.label}
        {field.required ? <span className="text-bronze-ink"> *</span> : null}
      </label>
      <Control field={field} value={value} id={id} describedBy={describedBy} invalid={Boolean(error)} />
      {field.help && !error ? (
        <p id={`${id}-help`} className="text-xs text-stone">
          {field.help}
        </p>
      ) : null}
      {error ? <FieldError id={id} error={error} /> : null}
    </div>
  );
}

function FieldError({ id, error }: { id: string; error: string }) {
  return (
    <p id={`${id}-error`} role="alert" className="text-xs font-medium text-danger">
      {error}
    </p>
  );
}

function Control({ field, value, id, describedBy, invalid }: { field: FieldDef; value: unknown; id: string; describedBy?: string; invalid: boolean }) {
  const common = { id, name: field.name, "aria-describedby": describedBy, "aria-invalid": invalid || undefined, required: field.required };

  switch (field.type) {
    case "textarea":
      return <textarea {...common} rows={field.rows ?? 4} defaultValue={String(value ?? "")} placeholder={field.placeholder} className={cn(inputClass, "py-2 leading-relaxed")} />;
    case "list":
      return (
        <textarea
          {...common}
          rows={field.rows ?? 4}
          defaultValue={Array.isArray(value) ? value.join("\n") : String(value ?? "")}
          placeholder={field.placeholder ?? "One item per line"}
          className={cn(inputClass, "py-2 leading-relaxed")}
        />
      );
    case "select":
      return (
        <select {...common} defaultValue={String(value ?? "")} className={cn(inputClass, "h-10")}>
          <option value="">{field.required ? "Select…" : "— None —"}</option>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "multiselect": {
      const selected = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="flex flex-wrap gap-2 border border-line bg-paper p-3" role="group" aria-labelledby={id}>
          {field.options.map((o) => (
            <label key={o.value} className="inline-flex min-h-8 items-center gap-2 border border-line px-2.5 text-xs">
              <input type="checkbox" name={field.name} value={o.value} defaultChecked={selected.includes(o.value)} className="accent-[#111]" />
              {o.label}
            </label>
          ))}
        </div>
      );
    }
    case "items":
      return <ItemsEditor field={field} value={value} />;
    case "image":
    case "video":
      return <UploadField field={field} value={String(value ?? "")} common={common} />;
    case "number":
      return <input {...common} type="number" step="1" defaultValue={value === null || value === undefined ? "" : String(value)} placeholder={field.placeholder} className={cn(inputClass, "h-10")} />;
    case "date":
      return <input {...common} type="date" defaultValue={String(value ?? "")} className={cn(inputClass, "h-10")} />;
    default:
      return (
        <input
          {...common}
          type={field.type === "email" ? "email" : field.type === "url" ? "url" : field.type === "tel" ? "tel" : "text"}
          defaultValue={String(value ?? "")}
          placeholder={field.placeholder}
          className={cn(inputClass, "h-10")}
        />
      );
  }
}

function UploadField({ field, value, common }: { field: FieldDef; value: string; common: Record<string, unknown> }) {
  const [url, setUrl] = useState(value);
  const [status, setStatus] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const isImage = field.type === "image";

  const upload = async (file: File) => {
    setStatus(`Uploading ${file.name}…`);
    const body = new FormData();
    body.append("file", file);
    try {
      const res = await fetch("/api/admin/media", { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || "Upload failed");
      setUrl(data.url);
      setStatus("Uploaded. Remember to save.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input {...common} type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder={field.placeholder ?? (isImage ? "/media/… or https://…" : "/media/…mp4")} className={cn(inputClass, "h-10 flex-1")} />
        <button type="button" onClick={() => fileRef.current?.click()} className="min-h-10 shrink-0 border border-ink/20 px-3 text-xs font-semibold hover:border-ink">
          Upload
        </button>
        <input
          ref={fileRef}
          type="file"
          accept={isImage ? "image/jpeg,image/png,image/webp,image/avif,image/gif" : "video/mp4,video/webm,video/quicktime"}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
            e.target.value = "";
          }}
        />
      </div>
      {status ? (
        <p className="text-xs text-stone" role="status">
          {status}
        </p>
      ) : null}
      {url && isImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="h-28 w-auto max-w-full border border-line object-cover" />
      ) : null}
      {url && !isImage ? <video src={url} className="h-28 w-auto max-w-full border border-line bg-black" muted preload="metadata" /> : null}
    </div>
  );
}

function ItemsEditor({ field, value }: { field: Extract<FieldDef, { type: "items" }>; value: unknown }) {
  const [rows, setRows] = useState<Record<string, unknown>[]>(Array.isArray(value) ? (value as Record<string, unknown>[]) : []);

  const update = (i: number, key: string, v: unknown) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: v } : row)));
  const move = (i: number, dir: -1 | 1) =>
    setRows((r) => {
      const next = [...r];
      const j = i + dir;
      if (j < 0 || j >= next.length) return r;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div className="space-y-3">
      <input type="hidden" name={field.name} value={JSON.stringify(rows)} />
      {rows.map((row, i) => (
        <fieldset key={i} className="border border-line bg-ivory p-3">
          <legend className="px-1 text-xs font-semibold">
            {field.itemLabel ?? "Item"} {i + 1}
          </legend>
          <div className="grid gap-3 md:grid-cols-2">
            {field.fields.map((sub) => {
              const v = row[sub.name];
              const subId = `${field.name}-${i}-${sub.name}`;
              return (
                <label key={sub.name} htmlFor={subId} className={cn("flex flex-col gap-1 text-xs font-semibold", (sub.type === "textarea" || sub.type === "list") && "md:col-span-2")}>
                  {sub.label}
                  {sub.type === "textarea" || sub.type === "list" ? (
                    <textarea
                      id={subId}
                      rows={sub.type === "textarea" ? (sub.rows ?? 2) : 3}
                      value={sub.type === "list" ? (Array.isArray(v) ? v.join("\n") : String(v ?? "")) : String(v ?? "")}
                      onChange={(e) => update(i, sub.name, sub.type === "list" ? e.target.value.split("\n") : e.target.value)}
                      className={cn(inputClass, "py-2 font-normal")}
                    />
                  ) : sub.type === "select" ? (
                    <select id={subId} value={String(v ?? "")} onChange={(e) => update(i, sub.name, e.target.value)} className={cn(inputClass, "h-10 font-normal")}>
                      <option value="">—</option>
                      {sub.options.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input id={subId} value={String(v ?? "")} onChange={(e) => update(i, sub.name, e.target.value)} className={cn(inputClass, "h-10 font-normal")} />
                  )}
                </label>
              );
            })}
          </div>
          <div className="mt-2 flex gap-3 text-xs">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="font-semibold disabled:opacity-30">
              ↑ Up
            </button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="font-semibold disabled:opacity-30">
              ↓ Down
            </button>
            <button type="button" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} className="ml-auto font-semibold text-danger">
              Remove
            </button>
          </div>
        </fieldset>
      ))}
      <button type="button" onClick={() => setRows((r) => [...r, {}])} className="min-h-10 border border-dashed border-ink/30 px-4 text-xs font-semibold hover:border-ink">
        + Add {(field.itemLabel ?? "item").toLowerCase()}
      </button>
    </div>
  );
}
