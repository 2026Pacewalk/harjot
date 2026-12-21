"use client";

import Link from "next/link";
import { useActionState } from "react";
import { adminButton } from "@/components/admin/ui";
import { changeOwnPassword } from "../../actions/users";

export function PasswordForm() {
  const [state, action, pending] = useActionState(changeOwnPassword, undefined);
  const input = "mt-1 h-10 w-full border border-line px-3 text-sm font-normal outline-none focus:border-ink";

  return (
    <form action={action} className="space-y-4">
      <label className="block text-xs font-semibold">
        Current password
        <input type="password" name="current" autoComplete="current-password" required className={input} />
      </label>
      <label className="block text-xs font-semibold">
        New password
        <input type="password" name="password" autoComplete="new-password" minLength={12} required className={input} />
        <span className="mt-1 block font-normal text-stone">At least 12 characters.</span>
      </label>
      <label className="block text-xs font-semibold">
        Confirm new password
        <input type="password" name="confirm" autoComplete="new-password" required className={input} />
      </label>
      {state?.error ? <p className="text-sm text-danger" role="alert">{state.error}</p> : null}
      {state?.ok ? (
        <p className="text-sm text-success" role="status">
          {state.message}{" "}
          <Link href="/admin/login" className="underline">
            Sign in
          </Link>
        </p>
      ) : null}
      <button disabled={pending} className={adminButton.primary}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
