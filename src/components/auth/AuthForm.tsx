"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/auth/actions";

export type Field = { name: string; label: string; type: string; autoComplete: string; hint?: string };

export function AuthForm({ action, fields, submit }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  fields: Field[];
  submit: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-4">
      {state.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-negative-700">{state.error}</p>}
      {state.success && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-positive-700">{state.success}</p>}
      {fields.map((f) => (
        <label key={f.name} className="block text-sm font-semibold">
          {f.label}
          <input
            name={f.name} type={f.type} autoComplete={f.autoComplete} required
            defaultValue={state.values?.[f.name as "name" | "email"]}
            className="mt-1 block w-full rounded-xl border border-navy-100 px-3 py-3 text-base font-normal"
          />
          {f.hint && <span className="mt-1 block text-xs font-normal text-navy-700">{f.hint}</span>}
        </label>
      ))}
      <button disabled={pending} className="w-full rounded-xl bg-navy-900 px-5 py-3 font-semibold text-white disabled:opacity-60">
        {pending ? "A processar…" : submit}
      </button>
    </form>
  );
}
