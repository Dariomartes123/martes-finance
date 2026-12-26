"use client";

import { useActionState } from "react";
import { setPlan } from "@/lib/admin-actions";

const control = "mt-1 block w-full rounded-xl border border-navy-100 bg-white px-3 py-2 text-base font-normal";

export function PlanForm({ user, plan, paidUntil }: { user: string; plan: string; paidUntil: string }) {
  const [state, action, pending] = useActionState(setPlan, {});
  return (
    <form action={action} className="mt-3 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
      <input type="hidden" name="user" value={user} />
      <label className="text-sm font-semibold">Plano
        <select key={plan} name="plan" defaultValue={plan} className={control}>
          <option value="gratuito">Gratuito</option>
          <option value="pago">Pago</option>
        </select>
      </label>
      <label className="text-sm font-semibold">Pago até
        <input key={paidUntil} type="date" name="until" defaultValue={paidUntil} className={control} />
      </label>
      <button disabled={pending} className="rounded-xl bg-navy-900 px-4 py-2 font-semibold text-white disabled:opacity-60 min-[360px]:col-span-2">
        {pending ? "A guardar…" : "Guardar plano"}
      </button>
      {state.error && <p role="alert" className="text-sm text-negative-700 min-[360px]:col-span-2">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-positive-700 min-[360px]:col-span-2">{state.success}</p>}
    </form>
  );
}
