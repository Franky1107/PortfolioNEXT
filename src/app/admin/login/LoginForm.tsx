"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, type FormState } from "../actions";

/** Dark, centred sign-in card for the admin portal. */
export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <div className="grid min-h-[100svh] place-items-center px-5">
      <form action={action} className="flex w-full max-w-sm flex-col gap-7 rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-10">
        <div>
          <span className="type-wide text-[1.6rem] leading-none">SM</span>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">Admin portal</p>
          <h1 className="type-heavy mt-2 text-[2.6rem] uppercase leading-none">Sign in</h1>
        </div>
        <label className="flex flex-col gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">Password</span>
          <input
            type="password"
            name="password"
            required
            autoFocus
            autoComplete="current-password"
            className="rounded-xl border border-white/15 bg-black px-4 py-3 text-[16px] outline-none focus:border-accent"
          />
        </label>
        {state.error && <p role="alert" className="font-mono text-[12px] text-accent">{state.error}</p>}
        <button disabled={pending} className="rounded-full bg-white px-6 py-3 text-[15px] font-medium text-black transition-colors hover:bg-accent hover:text-white disabled:opacity-50">
          {pending ? "Checking…" : "Enter"}
        </button>
        <Link href="/" className="text-center font-mono text-[11px] uppercase tracking-[0.12em] text-white/40 hover:text-accent">← Back to site</Link>
      </form>
    </div>
  );
}
