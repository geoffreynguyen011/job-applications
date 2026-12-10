"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="card w-full max-w-sm p-8">
        <h1 className="mb-1 text-2xl font-bold">Welcome back</h1>
        <p className="mb-6 text-sm text-slate-500">Log in to continue.</p>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>
          )}
          <input name="email" type="email" placeholder="Email" required className="input" />
          <input name="password" type="password" placeholder="Password" required className="input" />
          <button type="submit" disabled={pending} className="btn-primary w-full">
            {pending ? "Logging in..." : "Log in"}
          </button>
        </form>
      </div>
    </div>
  );
}