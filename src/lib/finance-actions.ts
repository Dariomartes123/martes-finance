"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "./auth/session";
import { EXPENSE_CATEGORIES } from "./finance";
import { amount, debtSchema, depositSchema, goalSchema, id, monthSchema, movementSchema, paymentSchema } from "./finance-schemas";

export type ActionState = { error?: string; success?: string; values?: Record<string, string> };

const FAILED = "Não foi possível guardar. Tente novamente.";
const fields = (form: FormData) =>
  Object.fromEntries([...form].filter(([k]) => !k.startsWith("$"))) as Record<string, string>;
const done = (success: string): ActionState => {
  revalidatePath("/painel", "layout");
  return { success };
};
const message = (error: { message: string }) =>
  error.message.includes("pagamento_excede_divida") ? "O pagamento é maior do que o saldo em dívida."
  : error.message.includes("valor_inferior_ao_pago") ? "O valor da dívida não pode ser inferior ao que já pagou."
  : FAILED;

export async function saveMovement(_: ActionState, form: FormData): Promise<ActionState> {
  const values = fields(form);
  const parsed = movementSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };
  const { kind, category, amount: cents, date, description } = parsed.data;
  const { supabase } = await requireUser();
  const row = { kind, category, amount_cents: cents, occurred_on: date, description };

  if (values.id) {
    const rowId = id.safeParse(values.id);
    if (!rowId.success) return { error: FAILED, values };
    const { data, error } = await supabase.from("movements").update(row)
      .eq("id", rowId.data).eq("kind", kind).is("debt_payment_id", null).select("id");
    if (error || !data?.length) return { error: FAILED, values };
    revalidatePath("/painel", "layout");
    redirect(`/painel/${kind}s?mes=${date.slice(0, 7)}&ok=alterado`);
  }
  const { error } = await supabase.from("movements").insert(row);
  if (error) return { error: FAILED, values };
  return done(`Guardado em ${date.slice(5, 7)}/${date.slice(0, 4)}.`);
}

export async function saveDeposit(_: ActionState, form: FormData): Promise<ActionState> {
  const values = fields(form);
  const parsed = depositSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };
  const { amount: cents, date, description, goalId } = parsed.data;
  const { supabase } = await requireUser();
  const row = { kind: "poupanca", category: "Poupança", amount_cents: cents, occurred_on: date, description, goal_id: goalId };

  if (values.id) {
    const rowId = id.safeParse(values.id);
    if (!rowId.success) return { error: FAILED, values };
    const { data, error } = await supabase.from("movements").update(row)
      .eq("id", rowId.data).eq("kind", "poupanca").select("id");
    if (error || !data?.length) return { error: FAILED, values };
    revalidatePath("/painel", "layout");
    redirect(`/painel/poupancas?mes=${date.slice(0, 7)}&ok=alterado`);
  }
  const { error } = await supabase.from("movements").insert(row);
  if (error) return { error: FAILED, values };
  return done(`Depósito guardado em ${date.slice(5, 7)}/${date.slice(0, 4)}.`);
}

export async function saveGoal(_: ActionState, form: FormData): Promise<ActionState> {
  const values = fields(form);
  const parsed = goalSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };
  const { supabase } = await requireUser();
  const row = { name: parsed.data.name, target_cents: parsed.data.amount, deadline: parsed.data.date };

  if (values.id) {
    const rowId = id.safeParse(values.id);
    if (!rowId.success) return { error: FAILED, values };
    const { data, error } = await supabase.from("goals").update(row).eq("id", rowId.data).select("id");
    if (error || !data?.length) return { error: FAILED, values };
    revalidatePath("/painel", "layout");
    redirect("/painel/metas?ok=alterado");
  }
  const { error } = await supabase.from("goals").insert(row);
  if (error) return { error: FAILED, values };
  return done("Meta criada.");
}

export async function saveDebt(_: ActionState, form: FormData): Promise<ActionState> {
  const values = fields(form);
  const parsed = debtSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };
  const { supabase } = await requireUser();
  const row = { creditor: parsed.data.creditor, initial_cents: parsed.data.amount, due_date: parsed.data.date };

  if (values.id) {
    const rowId = id.safeParse(values.id);
    if (!rowId.success) return { error: FAILED, values };
    const { data, error } = await supabase.from("debts").update(row).eq("id", rowId.data).select("id");
    if (error || !data?.length) return { error: error ? message(error) : FAILED, values };
    revalidatePath("/painel", "layout");
    redirect("/painel/dividas?ok=alterado");
  }
  const { error } = await supabase.from("debts").insert(row);
  if (error) return { error: FAILED, values };
  return done("Dívida registada.");
}

export async function payDebt(_: ActionState, form: FormData): Promise<ActionState> {
  const values = fields(form);
  const parsed = paymentSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("pay_debt", {
    p_debt: parsed.data.debtId, p_amount: parsed.data.amount, p_date: parsed.data.date,
  });
  if (error) return { error: message(error), values };
  return done("Pagamento registado também nas despesas.");
}

export async function saveBudget(_: ActionState, form: FormData): Promise<ActionState> {
  const values = fields(form);
  const month = monthSchema.safeParse(values.month);
  if (!month.success) return { error: "Mês inválido.", values };

  const rows: { month: string; category: string; planned_cents: number }[] = [];
  const empty: string[] = [];
  for (const category of EXPENSE_CATEGORIES) {
    const text = (values[category] ?? "").trim();
    if (!text) { empty.push(category); continue; }
    const parsed = amount.safeParse(text);
    if (!parsed.success) return { error: `${category}: ${parsed.error.issues[0].message} Deixe vazio para não orçamentar.`, values };
    rows.push({ month: `${month.data}-01`, category, planned_cents: parsed.data });
  }
  const { supabase, user } = await requireUser();
  if (rows.length) {
    const { error } = await supabase.from("budgets")
      .upsert(rows.map((r) => ({ ...r, user_id: user.id })), { onConflict: "user_id,month,category" });
    if (error) return { error: FAILED, values };
  }
  if (empty.length) {
    const { error } = await supabase.from("budgets").delete().eq("month", `${month.data}-01`).in("category", empty);
    if (error) return { error: FAILED, values };
  }
  return { ...done("Orçamento guardado."), values };
}

const TARGETS = {
  movimento: { table: "movements", path: "/painel" },
  meta: { table: "goals", path: "/painel/metas" },
  divida: { table: "debts", path: "/painel/dividas" },
  pagamento: { table: "debt_payments", path: "/painel/dividas" },
} as const;

export async function removeRecord(form: FormData) {
  const rowId = id.parse(form.get("id"));
  const target = TARGETS[form.get("target") as keyof typeof TARGETS];
  if (!target) throw new Error("Pedido inválido");
  const { supabase } = await requireUser();
  let query = supabase.from(target.table).delete().eq("id", rowId);
  if (target.table === "movements") query = query.is("debt_payment_id", null);
  const { data, error } = await query.select("id");

  const back = String(form.get("back") ?? "");
  const path = /^\/painel\/(receitas|despesas|poupancas|metas|dividas)(\?mes=\d{4}-\d{2})?$/.test(back) ? back : target.path;
  revalidatePath("/painel", "layout");
  redirect(`${path}${path.includes("?") ? "&" : "?"}ok=${error || !data?.length ? "falhou" : "apagado"}`);
}
