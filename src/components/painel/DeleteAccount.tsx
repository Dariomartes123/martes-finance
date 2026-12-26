"use client";

import { useActionState } from "react";
import { deleteAccount } from "@/lib/account-actions";

const control = "mt-1 block w-full rounded-xl border border-navy-100 bg-white px-3 py-3 text-base font-normal";

export function DeleteAccount() {
  const [state, action, pending] = useActionState(deleteAccount, {});
  return (
    <details className="rounded-2xl border border-navy-100 bg-white p-4">
      <summary className="cursor-pointer font-semibold text-negative-700">Eliminar a minha conta</summary>
      <form action={action} className="mt-3 space-y-3">
        <p className="text-sm text-navy-700">Apaga a conta e todos os registos. Não é possível recuperar. Se quiser guardar uma cópia, descarregue primeiro os dados.</p>
        {state.error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-negative-700">{state.error}</p>}
        <label className="block text-sm font-semibold">Palavra-passe
          <input name="password" type="password" autoComplete="current-password" required className={control} />
        </label>
        <label className="block text-sm font-semibold">Escreva ELIMINAR para confirmar
          <input name="confirm" autoComplete="off" autoCapitalize="characters" required className={control} />
        </label>
        <button disabled={pending} className="w-full rounded-xl bg-negative-700 px-5 py-3 font-semibold text-white disabled:opacity-60">
          {pending ? "A eliminar…" : "Eliminar definitivamente"}
        </button>
      </form>
    </details>
  );
}
