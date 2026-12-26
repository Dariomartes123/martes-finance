import "server-only";
import { requireUser } from "./auth/session";
import { lastDay } from "./dates";
import type { BudgetLine, Debt, Goal, Movement } from "./finance";
import { sum } from "./money";

function check<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error || result.data === null) throw new Error(result.error?.message ?? "Sem dados");
  return result.data;
}

type Row = { id: string; kind: Movement["kind"]; category: string; description: string; amount_cents: number; occurred_on: string; debt_payment_id: string | null; goal_id: string | null };
export type StoredMovement = Movement & { linked: boolean; goalId: string | null };

const toMovement = (r: Row) => ({
  id: r.id, kind: r.kind, category: r.category, description: r.description || r.category,
  amount: r.amount_cents, date: r.occurred_on, linked: r.debt_payment_id !== null, goalId: r.goal_id,
}) as StoredMovement;

/** Lê todas as linhas do intervalo, em páginas (a API limita cada pedido a 1000). */
async function between(from: string, to: string, kind?: Movement["kind"]) {
  const { supabase } = await requireUser();
  const all: Row[] = [];
  for (let start = 0; ; start += 1000) {
    let query = supabase.from("movements").select("*")
      .gte("occurred_on", from).lte("occurred_on", to)
      .order("occurred_on", { ascending: false }).order("created_at", { ascending: false }).order("id");
    if (kind) query = query.eq("kind", kind);
    const page = check(await query.range(start, start + 999)) as Row[];
    all.push(...page);
    if (page.length < 1000) return all.map(toMovement);
  }
}

export const monthMovements = (month: string, kind?: Movement["kind"]) =>
  between(`${month}-01`, lastDay(month), kind);
export const yearMovements = (year: string) => between(`${year}-01-01`, `${year}-12-31`);

export type StoredGoal = Goal & { id: string };

export async function allGoals(): Promise<StoredGoal[]> {
  const { supabase } = await requireUser();
  const [goals, totals] = await Promise.all([
    supabase.from("goals").select("id, name, target_cents, deadline").order("deadline"),
    supabase.rpc("goal_totals"),
  ]);
  const saved = new Map((check(totals) as { goal_id: string; total: number }[]).map((t) => [t.goal_id, t.total]));
  return (check(goals) as { id: string; name: string; target_cents: number; deadline: string }[])
    .map((g) => ({ id: g.id, name: g.name, target: g.target_cents, deadline: g.deadline, saved: saved.get(g.id) ?? 0 }));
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
