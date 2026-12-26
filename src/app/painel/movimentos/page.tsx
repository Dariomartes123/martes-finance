import type { Metadata } from "next";
import Link from "next/link";
import { Movements, Panel } from "@/components/dashboard/Parts";
import { recentMovements } from "@/lib/finance-data";

export const metadata: Metadata = { title: "Movimentos" };

const AREAS = [["/painel/receitas", "Receitas"], ["/painel/despesas", "Despesas"], ["/painel/dividas", "Dívidas"], ["/painel/poupancas", "Poupanças"]];

export default async function Page() {
  const recent = await recentMovements(30);
  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">Movimentos</h1>
      <div className="grid grid-cols-2 gap-3">
        {AREAS.map(([href, label]) => <Link key={href} href={href} className="rounded-2xl border border-navy-100 bg-white p-4 font-display font-bold text-navy-900">{label}</Link>)}
      </div>
      <Panel title="Mais recentes">
        {recent.length ? <Movements movements={recent} /> : <p className="text-sm text-navy-700">Ainda não há movimentos.</p>}
      </Panel>
    </>
  );
}
