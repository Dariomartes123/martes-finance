import { type Cents, subtract, sum } from "./money";

export const EXPENSE_CATEGORIES = [
  "Alimentação", "Habitação", "Transporte", "Saúde", "Educação", "Lazer", "Dívidas", "Outros",
] as const;
export const INCOME_CATEGORIES = ["Salário", "Rendimentos extras", "Outras entradas"] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];

type Base = { id: string; date: string; description: string; amount: Cents };
export type Movement =
  | (Base & { kind: "receita"; category: IncomeCategory })
  | (Base & { kind: "despesa"; category: ExpenseCategory })
  | (Base & { kind: "poupanca"; category: "Poupança" });

export type BudgetLine = { category: ExpenseCategory; planned: Cents };
export type Debt = { creditor: string; initial: Cents; paid: Cents; dueDate: string };
export type Goal = { name: string; target: Cents; saved: Cents; deadline: string };

const total = (movements: readonly Movement[], kind: Movement["kind"]) =>
  sum(movements.filter((m) => m.kind === kind).map((m) => m.amount));

/** `month` no formato "AAAA-MM". */
export const inMonth = (movements: readonly Movement[], month: string) =>
  movements.filter((m) => m.date.startsWith(month));

export function totals(movements: readonly Movement[]) {
  const income = total(movements, "receita");
  const expenses = total(movements, "despesa");
  const saved = total(movements, "poupanca");
  return { income, expenses, saved, balance: subtract(subtract(income, expenses), saved) };
}

export const debtRemaining = (debt: Debt): Cents => Math.max(0, subtract(debt.initial, debt.paid));
export const pendingDebt = (debts: readonly Debt[]) => sum(debts.map(debtRemaining));

export function budgetSummary(lines: readonly BudgetLine[], movements: readonly Movement[], month: string) {
  const spentIn = (category: ExpenseCategory) =>
    sum(inMonth(movements, month)
      .filter((m) => m.kind === "despesa" && m.category === category)
      .map((m) => m.amount));
  const rows = lines.map((line) => ({ ...line, spent: spentIn(line.category) }));
  const planned = sum(rows.map((r) => r.planned));
  // Inclui despesas em categorias sem orçamento definido.
  const spent = total(inMonth(movements, month), "despesa");
  return { rows, planned, spent, available: subtract(planned, spent) };
}

export const monthlySeries = (movements: readonly Movement[], months: readonly string[]) =>
  months.map((month) => {
    const { income, expenses } = totals(inMonth(movements, month));
    return { month, income, expenses };
  });

export const latest = (movements: readonly Movement[], count: number) =>
  [...movements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, count);

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
export const monthLabel = (month: string) => MONTHS[Number(month.slice(5, 7)) - 1];
export const dateLabel = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};
