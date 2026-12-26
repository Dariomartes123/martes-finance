"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";

export type AccountState = { error?: string };

export async function deleteAccount(_: AccountState, form: FormData): Promise<AccountState> {
  if (String(form.get("confirm") ?? "").trim() !== "ELIMINAR") return { error: "Escreva ELIMINAR para confirmar." };
  const password = String(form.get("password") ?? "");
  if (!password) return { error: "Introduza a palavra-passe." };

  const { supabase, user } = await requireUser();
  // Nova autenticação: a base de dados só elimina logo após a palavra-passe ser introduzida.
  const check = await supabase.auth.signInWithPassword({ email: user.email!, password });
  if (check.error) return { error: "Palavra-passe incorreta." };

  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    console.error("Falha ao eliminar conta:", error.code);
    return { error: "Não foi possível eliminar a conta. Nada foi apagado." };
  }
  await supabase.auth.signOut({ scope: "local" });
  redirect("/conta-eliminada");
}
