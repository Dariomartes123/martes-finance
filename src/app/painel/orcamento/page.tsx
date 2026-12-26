import type { Metadata } from "next";
import { Budget, Panel } from "@/components/dashboard/Parts";
import { ActionForm } from "@/components/painel/ActionForm";
import { MonthNav } from "@/components/painel/Common";
import { validMonth } from "@/lib/dates";
import { EXPENSE_CATEGORIES, budgetSummary } from "@/lib/finance";
import { saveBudget } from "@/lib/finance-actions";
import { monthBudget, monthMovements } from "@/lib/finance-data";
import { formatKz } from "@/lib/money";

export const metadata: Metadata = { title: "Orçamento" };

export default async function Page({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const month = validMonth((await searchParams).mes);
  const [lines, movements] = await Promise.all([monthBudget(month), monthMovements(month)]);
  const summary = budgetSummary(lines, movements, month);
  const text = (category: string) => {
    const line = lines.find((l) => l.category === category);
    return line ? formatKz(line.planned).replace(/\s?Kz$/, "").replace(/\u00a0/g, " ") : "";
  };

  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">Orçamento</h1>
      <MonthNav month={month} path="/painel/orcamento" />
      <Panel title="Previsto e realizado">
        {lines.length ? <Budget summary={summary} /> : <p className="text-sm text-navy-700">Ainda não definiu o orçamento deste mês. Gasto até agora: {formatKz(summary.spent)}.</p>}
      </Panel>
      <Panel title="Definir valores (Kz)">
        <ActionForm
          key={month} action={saveBudget} hidden={{ month }} submit="Guardar orçamento"
          fields={EXPENSE_CATEGORIES.map((c) => ({ name: c, label: c, type: "money" as const, optional: true, value: text(c) }))}
        />
      </Panel>
    </>
  );
}
