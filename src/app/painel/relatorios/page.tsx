import type { Metadata } from "next";
import { CashflowChart } from "@/components/dashboard/CashflowChart";
import { Panel } from "@/components/dashboard/Parts";
import { MonthNav } from "@/components/painel/Common";
import { validMonth } from "@/lib/dates";
import { monthLabel } from "@/lib/finance";
import { monthMovements, monthlyTotals } from "@/lib/finance-data";
import { formatKz } from "@/lib/money";
import { byCategory, yearReport } from "@/lib/reports";

export const metadata: Metadata = { title: "Relatórios" };

export default async function Page({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const month = validMonth((await searchParams).mes);
  const year = month.slice(0, 4);
  const [totals, movements] = await Promise.all([monthlyTotals(), monthMovements(month)]);
  const report = yearReport(totals, year);
  const current = report.rows[Number(month.slice(5)) - 1];
  const categories = byCategory(movements);
  const active = report.rows.filter((r) => r.income || r.expenses || r.saved);
  const summary = [["Receitas", current.income], ["Despesas", current.expenses], ["Poupado", current.saved], ["Resultado", current.result]] as const;

  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">Relatórios</h1>
      <MonthNav month={month} path="/painel/relatorios" />
      <Panel title="Resumo do mês">
        <dl className="space-y-1 text-sm">
          {summary.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3"><dt>{label}</dt><dd className="font-semibold tabular-nums">{formatKz(value)}</dd></div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-navy-700">Resultado = receitas − despesas − poupança.</p>
      </Panel>
      <Panel title="Despesas por categoria">
        {categories.length === 0 && <p className="text-sm text-navy-700">Sem despesas neste mês.</p>}
        <ul className="space-y-3">
          {categories.map((c) => (
            <li key={c.category} className="text-sm">
              <div className="flex justify-between gap-3"><span>{c.category} · {c.share}%</span><span className="tabular-nums">{formatKz(c.amount)}</span></div>
              <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-navy-100"><div className="h-full rounded-full bg-navy-900" style={{ width: `${c.share}%` }} /></div>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title={`Ano ${year}`}>
        <CashflowChart data={report.rows} />
        <p className="mt-3 text-sm">Receitas {formatKz(report.income)} · Despesas {formatKz(report.expenses)} · Poupado {formatKz(report.saved)}</p>
        <ul className="mt-2 divide-y divide-navy-100 text-sm">
          {active.map((r) => (
            <li key={r.month} className="flex justify-between gap-3 py-2">
              <span>{monthLabel(r.month)}: resultado</span>
              <span className={`tabular-nums font-semibold ${r.result < 0 ? "text-negative-700" : ""}`}>{formatKz(r.result)}</span>
            </li>
          ))}
        </ul>
      </Panel>
      {/* Ligação normal: o navegador descarrega o ficheiro. */}
      <a href={`/painel/relatorios/csv?ano=${year}`} download className="block rounded-xl bg-navy-900 px-5 py-3 text-center font-semibold text-white">
        Descarregar movimentos de {year} (CSV)
      </a>
    </>
  );
}
