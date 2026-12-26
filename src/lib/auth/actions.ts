"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { RECOVERY_COOKIE } from "./routes";
import { createClient } from "@/lib/supabase/server";
import { resetSchema, signInSchema, signUpSchema, updatePasswordSchema } from "./schemas";

export type FormState = { error?: string; success?: string; values?: { name?: string; email?: string } };

const NOT_CONFIGURED = "O serviço de contas ainda não está configurado.";
const GENERIC = "Não foi possível concluir o pedido. Tente novamente dentro de alguns minutos.";
const siteUrl = () =>
  process.env.SITE_URL ??
  (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

function parse<T extends z.ZodType>(schema: T, form: FormData) {
  const result = schema.safeParse(Object.fromEntries(form));
  return result.success
    ? { data: result.data as z.output<T> }
    : { error: result.error.issues[0].message };
}

const keep = (form: FormData) => ({
  name: String(form.get("name") ?? ""),
  email: String(form.get("email") ?? ""),
});

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const values = keep(form);
  const { data, error: invalid } = parse(signUpSchema, form);
  if (!data) return { error: invalid, values };
  const supabase = await createClient();
  if (!supabase) return { error: NOT_CONFIGURED, values };

  const { data: result, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: { data: { full_name: data.name }, emailRedirectTo: `${siteUrl()}/auth/confirm` },
  });
  if (error) return { error: GENERIC, values };
  if (result.session) redirect("/painel");
  // Resposta igual quer o email já exista ou não.
  return { success: "Verifique o seu email para confirmar a conta. Abra a ligação neste mesmo navegador." };
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const values = keep(form);
  const { data, error: invalid } = parse(signInSchema, form);
  if (!data) return { error: invalid, values };
  const supabase = await createClient();
  if (!supabase) return { error: NOT_CONFIGURED, values };

  const { error } = await supabase.auth.signInWithPassword(data);
  if (error) return { error: "Email ou palavra-passe incorretos, ou conta por confirmar.", values };
  revalidatePath("/", "layout");
  redirect("/painel");
}

export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  const values = keep(form);
  const { data, error: invalid } = parse(resetSchema, form);
  if (!data) return { error: invalid, values };
  const supabase = await createClient();
  if (!supabase) return { error: NOT_CONFIGURED, values };

  const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
    redirectTo: `${siteUrl()}/auth/confirm?next=/nova-palavra-passe`,
  });
  if (error) console.error("Falha no pedido de recuperação:", error.code);
  // Não revela se existe conta com este email.
  return { success: "Se existir uma conta com este email, receberá uma ligação. Abra-a neste mesmo navegador." };
}

export async function updatePassword(_: FormState, form: FormData): Promise<FormState> {
  const { data, error: invalid } = parse(updatePasswordSchema, form);
  if (!data) return { error: invalid };
  const supabase = await createClient();
  if (!supabase) return { error: NOT_CONFIGURED };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/entrar");

  const store = await cookies();
  if (!store.has(RECOVERY_COOKIE)) return { error: "Peça uma nova ligação em «Esqueci-me da palavra-passe»." };

  const { error } = await supabase.auth.updateUser({ password: data.password });
  if (error) return { error: "Não foi possível alterar. Use uma palavra-passe diferente da anterior." };
  store.delete(RECOVERY_COOKIE);
  await supabase.auth.signOut({ scope: "others" });
  return { success: "Palavra-passe alterada. As outras sessões foram terminadas." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase?.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/entrar");
}
