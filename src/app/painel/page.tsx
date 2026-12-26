import type { Metadata } from "next";
import Link from "next/link";
import { CashflowChart } from "@/components/dashboard/CashflowChart";
import { Budget, Debts, Goals, Movements, Panel, Stat } from "@/components/dashboard/Parts";
import { requireUser } from "@/lib/auth/session";
import { shiftMonth, today } from "@/lib/dates";
import { budgetSummary, monthLabel, pendingDebt } from "@/lib/finance";
import { allDebts, allGoals, monthBudget, monthMovements, monthlyTotals, recentMovements } from "@/lib/finance-data";
import { subtract, sum } from "@/lib/money";

export const metadata: Metadata = { title: "O meu painel" };

export default async function Page() {
  const { supabase } = await requireUser();
  const month = today().slice(0, 7);
  const [profile, totals, budget, movements, debts, recent, goals] = await Promise.all([
    supabase.from("profiles").select("full_name").maybeSingle(),
    monthlyTotals(), monthBudget(month), monthMovements(month), allDebts(), recentMovements(8), allGoals(),
  ]);
  const total = (kind: string, m?: string) =>
    sum(totals.filter((t) => t.kind === kind && (!m || t.month === m)).map((t) => t.total));
  const series = [-5, -4, -3, -2, -1, 0].map((n) => shiftMonth(month, n))
    .map((m) => ({ month: m, income: total("receita", m), expenses: total("despesa", m) }));
  const balance = subtract(subtract(total("receita"), total("despesa")), total("poupanca"));
  const open = debts.filter((d) => d.paid < d.initial);

  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">Olá{profile.data?.full_name ? `, ${profile.data.full_name}` : ""}</h1>
      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
        <Stat featured label="Saldo atual" value={balance} hint="Receitas − despesas − poupança" />
        <Stat label="Receitas do mês" value={total("receita", month)} hint={monthLabel(month)} tone="positive" />
        <Stat label="Despesas do mês" value={total("despesa", month)} hint={monthLabel(month)} />
        <Stat label="Dívidas pendentes" value={pendingDebt(debts)} hint="Total por pagar" />
        <Stat label="Total poupado" value={total("poupanca")} hint="Soma dos depósitos" tone="positive" />
      </div>
      <nav aria-label="Ações rápidas" className="grid grid-cols-2 gap-2 md:hidden">
        <Link href="/painel/receitas" className="rounded-xl bg-positive-700 px-3 py-3 text-center font-semibold text-white">+ Receita</Link>
        <Link href="/painel/despesas" className="rounded-xl bg-navy-900 px-3 py-3 text-center font-semibold text-white">+ Despesa</Link>
      </nav>
      <Panel title="Receitas e despesas"><CashflowChart data={series} /></Panel>
      <Panel title="Orçamento do mês">
        {budget.length ? <Budget summary={budgetSummary(budget, movements, month)} />
          : <Link href="/painel/orcamento" className="underline">Definir o orçamento deste mês</Link>}
      </Panel>
      <Panel title="Metas financeiras">
        {goals.length ? <Goals goals={goals} /> : <Link href="/painel/metas" className="underline">Criar a primeira meta</Link>}
      </Panel>
      <Panel title="Dívidas">
        {open.length ? <Debts debts={open} /> : <p className="text-sm text-navy-700">Sem dívidas pendentes.</p>}
      </Panel>
      <Panel title="Últimos movimentos">
        {recent.length ? <Movements movements={recent} />
          : <p className="text-sm text-navy-700">Ainda não há movimentos. Comece por <Link href="/painel/receitas" className="underline">registar uma receita</Link>.</p>}
      </Panel>
    </>
  );
}
