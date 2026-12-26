import type { Metadata } from "next";
import { CashflowChart } from "@/components/dashboard/CashflowChart";
import { Budget, Debts, Goals, Movements, Panel, Stat } from "@/components/dashboard/Parts";
import { Logo } from "@/components/marca/Logo";
import { DEMO_CURRENT_MONTH, DEMO_MONTHS, demoBudget, demoDebts, demoGoals, demoMovements } from "@/lib/demo-data";
import { budgetSummary, inMonth, latest, monthlySeries, pendingDebt, totals } from "@/lib/finance";

export const metadata: Metadata = { title: "Demonstração" };

const NAV = [["#resumo", "Resumo"], ["#orcamento", "Orçamento"], ["#dividas", "Dívidas"], ["#metas", "Metas"], ["#movimentos", "Movimentos"]];

export default function DemoDashboard() {
  const all = totals(demoMovements);
  const month = totals(inMonth(demoMovements, DEMO_CURRENT_MONTH));

  return (
    <div className="min-h-dvh bg-navy-50 lg:flex">
      <aside className="bg-navy-950 px-4 py-3 lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:py-6">
        <Logo inverted />
        <nav aria-label="Secções do painel" className="mt-3 flex gap-1 overflow-x-auto text-sm text-white lg:mt-8 lg:flex-col">
          {NAV.map(([href, label]) => <a key={href} href={href} className="whitespace-nowrap rounded-lg px-3 py-2 hover:bg-white/10">{label}</a>)}
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-6xl min-w-0 space-y-4 p-4 lg:p-8">
        <p role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <strong>Dados de exemplo.</strong> Pessoa fictícia; nada é guardado numa base de dados.
        </p>
        <h1 id="resumo" className="font-display text-2xl font-extrabold">Resumo · Dezembro 2026</h1>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <Stat label="Saldo atual" value={all.balance} hint="Receitas − despesas − poupança" tone={all.balance > 0 ? "positive" : "neutral"} />
          <Stat label="Receitas do mês" value={month.income} hint="Dezembro" tone="positive" />
          <Stat label="Despesas do mês" value={month.expenses} hint="Dezembro" />
          <Stat label="Dívidas pendentes" value={pendingDebt(demoDebts)} hint="Total por pagar" />
          <Stat label="Total poupado" value={all.saved} hint="Desde Julho" tone="positive" />
        </div>
        <Panel title="Receitas e despesas"><CashflowChart data={monthlySeries(demoMovements, DEMO_MONTHS)} /></Panel>
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <Panel id="orcamento" title="Orçamento do mês"><Budget summary={budgetSummary(demoBudget, demoMovements, DEMO_CURRENT_MONTH)} /></Panel>
          <div className="space-y-4">
            <Panel id="metas" title="Metas financeiras"><Goals goals={demoGoals} /></Panel>
            <Panel id="dividas" title="Dívidas"><Debts debts={demoDebts} /></Panel>
          </div>
        </div>
        <Panel id="movimentos" title="Últimos movimentos"><Movements movements={latest(demoMovements, 8)} /></Panel>
      </main>
    </div>
  );
}
