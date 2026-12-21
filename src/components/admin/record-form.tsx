"use client";

import { useActionState } from "react";
import type { FieldDef } from "@/lib/fields";
import { FieldInput } from "./field-input";
import { adminButton } from "./ui";

export type RecordFormState = { error?: string; fieldErrors?: Record<string, string>; ok?: boolean; message?: string } | undefined;

type Props = {
  fields: FieldDef[];
  values: Record<string, unknown>;
  action: (prev: RecordFormState, formData: FormData) => Promise<RecordFormState>;
  submitLabel?: string;
  columns?: 1 | 2;
  children?: React.ReactNode;
};

/** Generic admin editor driven by field definitions. */
export function RecordForm({ fields, values, action, submitLabel = "Save", columns = 2, children }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state?.error ? (
        <p role="alert" className="border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger">
          {state.error}
        </p>
      ) : null}
      {state?.ok ? (
        <p role="status" className="border-l-2 border-success bg-success/5 px-4 py-3 text-sm text-success">
          {state.message ?? "Saved. The public website has been updated."}
        </p>
      ) : null}

      <div className={columns === 2 ? "grid gap-x-6 gap-y-5 md:grid-cols-2" : "grid gap-5"}>
        {fields.map((f) => (
          <FieldInput key={f.name} field={f} value={values[f.name]} error={state?.fieldErrors?.[f.name]} />
        ))}
      </div>

      {children}

      <div className="sticky bottom-0 -mx-5 flex items-center gap-3 border-t border-line bg-paper/95 px-5 py-4 backdrop-blur">
        <button type="submit" disabled={pending} className={adminButton.primary}>
          {pending ? "Saving…" : submitLabel}
        </button>
        <span className="text-xs text-stone">Changes go live on the website immediately after saving.</span>
      </div>
    </form>
  );
}
