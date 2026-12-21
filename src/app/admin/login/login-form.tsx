"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, undefined);

  return (
    <form action={action} className="space-y-5" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-[0.8rem] font-semibold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state?.email}
          className="h-12 border border-line bg-paper px-4 text-base outline-none focus:border-ink"
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-[0.8rem] font-semibold">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="h-12 border border-line bg-paper px-4 text-base outline-none focus:border-ink" />
      </div>
      {state?.error ? (
        <p role="alert" className="border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 w-full items-center justify-center bg-ink text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ivory disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
