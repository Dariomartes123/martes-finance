"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/finance-actions";

export type Field = {
  name: string; label: string; type?: "text" | "date" | "money" | "select";
  options?: readonly (string | { value: string; label: string })[]; value?: string; optional?: boolean;
};

const control = "mt-1 block w-full rounded-xl border border-navy-100 bg-white px-3 py-3 text-base font-normal";

export function ActionForm({ action, fields, hidden = {}, submit }: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  fields: Field[];
  hidden?: Record<string, string>;
  submit: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-3">
      {state.error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-negative-700">{state.error}</p>}
      {state.success && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-positive-700">{state.success}</p>}
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map((f) => {
        // Após um erro mantém o que foi escrito; após guardar volta ao valor inicial.
        const value = state.values?.[f.name] ?? f.value ?? "";
        return (
          <label key={f.name} className="block text-sm font-semibold">
            {f.label}
            {f.type === "select" ? (
              <select key={value} name={f.name} defaultValue={value} required={!f.optional} className={control}>
                <option value="" disabled={!f.optional}>{f.optional ? "Nenhuma" : "Escolher…"}</option>
                {f.options?.map((o) => typeof o === "string"
                  ? <option key={o}>{o}</option>
                  : <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : (
              <input
                name={f.name} defaultValue={value} required={!f.optional} className={control}
                type={f.type === "date" ? "date" : "text"}
                inputMode={f.type === "money" ? "decimal" : undefined}
              />
            )}
          </label>
        );
      })}
      <button disabled={pending} className="w-full rounded-xl bg-navy-900 px-5 py-3 font-semibold text-white disabled:opacity-60">
        {pending ? "A guardar…" : submit}
      </button>
    </form>
  );
}
