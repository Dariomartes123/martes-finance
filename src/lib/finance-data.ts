import "server-only";
import { requireUser } from "./auth/session";
import { lastDay } from "./dates";
import type { BudgetLine, Debt, Movement } from "./finance";
import { sum } from "./money";

function check<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error || result.data === null) throw new Error(result.error?.message ?? "Sem dados");
  return result.data;
}

type Row = { id: string; kind: Movement["kind"]; category: string; description: string; amount_cents: number; occurred_on: string; debt_payment_id: string | null };
export type StoredMovement = Movement & { linked: boolean };

const toMovement = (r: Row) => ({
  id: r.id, kind: r.kind, category: r.category, description: r.description || r.category,
  amount: r.amount_cents, date: r.occurred_on, linked: r.debt_payment_id !== null,
}) as StoredMovement;

export async function monthMovements(month: string, kind?: Movement["kind"]) {
  const { supabase } = await requireUser();
  let query = supabase.from("movements").select("*")
    .gte("occurred_on", `${month}-01`).lte("occurred_on", lastDay(month))
    .order("occurred_on", { ascending: false }).order("created_at", { ascending: false });
  if (kind) query = query.eq("kind", kind);
  return (check(await query) as Row[]).map(toMovement);
}

export async function recentMovements(count: number) {
  const { supabase } = await requireUser();
  const rows = check(await supabase.from("movements").select("*")
    .order("occurred_on", { ascending: false }).order("created_at", { ascending: false }).limit(count));
  return (rows as Row[]).map(toMovement);
}

export async function monthlyTotals() {
  const { supabase } = await requireUser();
  return check(await supabase.rpc("monthly_totals")) as { month: string; kind: Movement["kind"]; total: number }[];
}

export async function monthBudget(month: string): Promise<BudgetLine[]> {
  const { supabase } = await requireUser();
  const rows = check(await supabase.from("budgets").select("category, planned_cents").eq("month", `${month}-01`));
  return (rows as { category: BudgetLine["category"]; planned_cents: number }[])
    .map((r) => ({ category: r.category, planned: r.planned_cents }));
}

export type StoredDebt = Debt & { id: string; payments: { id: string; amount: number; date: string }[] };

export async function allDebts(): Promise<StoredDebt[]> {
  const { supabase } = await requireUser();
  const rows = check(await supabase.from("debts")
    .select("id, creditor, initial_cents, due_date, debt_payments(id, amount_cents, paid_on)")
    .order("due_date")) as {
    id: string; creditor: string; initial_cents: number; due_date: string;
    debt_payments: { id: string; amount_cents: number; paid_on: string }[];
  }[];
  return rows.map((d) => ({
    id: d.id, creditor: d.creditor, initial: d.initial_cents, dueDate: d.due_date,
    paid: sum(d.debt_payments.map((p) => p.amount_cents)),
    payments: d.debt_payments.map((p) => ({ id: p.id, amount: p.amount_cents, date: p.paid_on }))
      .sort((a, b) => b.date.localeCompare(a.date)),
  }));
}
