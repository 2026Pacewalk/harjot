// Field definitions drive the admin editors for settings, content blocks and records.

import type { Option } from "./constants";

type Base = {
  name: string;
  label: string;
  help?: string;
  placeholder?: string;
  required?: boolean;
  /** Admin only: options loaded from the database at render time. */
  source?: "projects" | "categories" | "categorySlugs";
  /** Admin only: spans both columns in the editor grid. */
  wide?: boolean;
};

export type FieldDef =
  | (Base & { type: "text" | "url" | "email" | "tel" | "image" | "video" | "date" | "number" })
  | (Base & { type: "textarea"; rows?: number })
  | (Base & { type: "boolean" })
  | (Base & { type: "select"; options: readonly Option[] })
  | (Base & { type: "list"; rows?: number })
  | (Base & { type: "multiselect"; options: readonly Option[] })
  | (Base & { type: "items"; fields: FieldDef[]; itemLabel?: string })
  /** Admin editor heading only — not a stored value. */
  | (Base & { type: "section" });

export type FieldGroup = {
  key: string;
  label: string;
  description?: string;
  fields: FieldDef[];
};
