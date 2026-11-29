"use client";

import { useActionState } from "react";

import { signInAction, type FormState } from "../actions";

const field =
  "mt-1.5 w-full rounded-lg border border-line px-3 py-2 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function SignInForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signInAction, {});
  return (
    <form action={action} className="mt-5 flex flex-col gap-4">
      <label className="text-sm font-semibold">
        Email
        <input name="email" type="email" autoComplete="username" required className={field} />
      </label>
      <label className="text-sm font-semibold">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={field} />
      </label>
      {state.error ? <p className="text-sm text-danger">{state.error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-primary px-4 py-2.5 text-[15px] font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
