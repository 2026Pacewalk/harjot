import "server-only";
import type { FieldDef } from "../fields";

/** Converts a submitted admin form into typed values according to field definitions. */
export function parseFields(fields: FieldDef[], formData: FormData, opts: { emptyAsString?: boolean } = {}) {
  const data: Record<string, unknown> = {};
  const errors: Record<string, string> = {};

  for (const field of fields) {
    const raw = formData.get(field.name);
    switch (field.type) {
      case "section":
        continue;
      case "boolean":
        data[field.name] = raw === "true" || raw === "on";
        break;
      case "number": {
        const s = String(raw ?? "").trim();
        const n = s === "" ? null : Number(s);
        if (n !== null && !Number.isFinite(n)) errors[field.name] = "Enter a number";
        data[field.name] = n === null ? null : Math.round(n);
        break;
      }
      case "date": {
        const s = String(raw ?? "").trim();
        const d = s ? new Date(`${s}T00:00:00`) : null;
        if (d && Number.isNaN(d.getTime())) errors[field.name] = "Enter a valid date";
        data[field.name] = d;
        break;
      }
      case "list":
        data[field.name] = String(raw ?? "")
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 100);
        break;
      case "multiselect":
        data[field.name] = formData.getAll(field.name).map(String).slice(0, 100);
        break;
      case "items": {
        try {
          const parsed = JSON.parse(String(raw ?? "[]"));
          data[field.name] = Array.isArray(parsed) ? parsed.slice(0, 100).map((row) => sanitizeItem(row, field.fields)) : [];
        } catch {
          errors[field.name] = "Could not read these items";
        }
        break;
      }
      default: {
        const s = String(raw ?? "").trim();
        data[field.name] = s === "" ? (opts.emptyAsString ? "" : null) : s.slice(0, field.type === "textarea" ? 20000 : 2000);
        if (s && field.type === "url" && !/^(https?:\/\/|\/)/i.test(s)) errors[field.name] = "Start with https://";
        if (s && (field.type === "image" || field.type === "video") && !/^(https?:\/\/|\/)/i.test(s)) errors[field.name] = "Upload a file or paste a full URL";
      }
    }
    const v = data[field.name];
    if (field.required && (v === null || v === "" || (Array.isArray(v) && !v.length))) errors[field.name] = `${field.label} is required`;
  }

  return { data, errors };
}

function sanitizeItem(row: unknown, fields: FieldDef[]) {
  const out: Record<string, unknown> = {};
  if (!row || typeof row !== "object") return out;
  for (const f of fields) {
    const v = (row as Record<string, unknown>)[f.name];
    if (f.type === "list") out[f.name] = Array.isArray(v) ? v.map(String).map((s) => s.trim()).filter(Boolean) : String(v ?? "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    else if (f.type === "boolean") out[f.name] = Boolean(v);
    else out[f.name] = String(v ?? "").slice(0, 5000);
  }
  return out;
}

/** Prepares a DB record for client form components (dates → yyyy-mm-dd). */
export function toFormValues(record: Record<string, unknown> | null, fields: FieldDef[]) {
  const values: Record<string, unknown> = {};
  for (const f of fields) {
    if (f.type === "section") continue;
    const v = record?.[f.name];
    if (f.type === "date") values[f.name] = v instanceof Date ? v.toISOString().slice(0, 10) : "";
    else values[f.name] = v ?? (f.type === "boolean" ? false : f.type === "list" || f.type === "items" || f.type === "multiselect" ? [] : "");
  }
  return values;
}
