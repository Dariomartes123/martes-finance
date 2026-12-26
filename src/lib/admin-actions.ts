"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";

const schema = z
  .object({ user: z.guid(), plan: z.enum(["gratuito", "pago"]), until: z.union([z.iso.date(), z.literal("")]) })
  .refine((v) => v.plan === "gratuito" || v.until !== "", { message: "Indique até quando o plano está pago." });

export type AdminState = { error?: string; success?: string };

export async function setPlan(_: AdminState, form: FormData): Promise<AdminState> {
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { supabase } = await requireUser();
  // A base de dados confirma que quem chama é administrador.
  const { error } = await supabase.rpc("admin_set_plan", { p_user: parsed.data.user, p_plan: parsed.data.plan, p_until: parsed.data.until || null });
  if (error) return { error: "Não foi possível alterar o plano." };
  revalidatePath("/painel/admin");
  return { success: "Plano atualizado." };
}
