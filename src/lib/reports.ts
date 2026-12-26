import { type ExpenseCategory, EXPENSE_CATEGORIES, type Movement } from "./finance";
import { type Cents, formatKz, percent, subtract, sum } from "./money";

type Total = { month: string; kind: Movement["kind"]; total: Cents };

export function yearReport(totals: readonly Total[], year: string) {
  const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  const of = (month: string, kind: Total["kind"]) =>
    sum(totals.filter((t) => t.month === month && t.kind === kind).map((t) => t.total));
  const rows = months.map((month) => {
    const income = of(month, "receita"), expenses = of(month, "despesa"), saved = of(month, "poupanca");
    return { month, income, expenses, saved, result: subtract(subtract(income, expenses), saved) };
  });
  const column = (key: "income" | "expenses" | "saved" | "result") => sum(rows.map((r) => r[key]));
  return { rows, income: column("income"), expenses: column("expenses"), saved: column("saved"), result: column("result") };
}

export function byCategory(movements: readonly Movement[]) {
  const expenses = movements.filter((m) => m.kind === "despesa");
  const total = sum(expenses.map((m) => m.amount));
  return EXPENSE_CATEGORIES.map((category: ExpenseCategory) => {
    const amount = sum(expenses.filter((m) => m.category === category).map((m) => m.amount));
    return { category, amount, share: percent(amount, total) };
  }).filter((c) => c.amount > 0).sort((a, b) => b.amount - a.amount);
}

/** Texto seguro para CSV: impede que folhas de cálculo executem o conteúdo como fórmula. */
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;
const decimal = (cents: Cents) => formatKz(cents).replace(/\s?Kz$/, "").replace(/\u00a0/g, "").replace("−", "-");

export function toCsv(movements: readonly Movement[]) {
  const names = { receita: "Receita", despesa: "Despesa", poupanca: "Poupança" };
  const lines = movements.map((m) =>
    [m.date, names[m.kind], cell(m.category), cell(m.description), decimal(m.amount)].join(";"));
  return "\uFEFF" + ["Data;Tipo;Categoria;Descrição;Valor (Kz)", ...lines].join("\r\n") + "\r\n";
}
