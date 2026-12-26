import type { Metadata } from "next";
import Link from "next/link";
import { Panel } from "@/components/dashboard/Parts";
import { ActionForm } from "@/components/painel/ActionForm";
import { Delete, MonthNav, Notice } from "@/components/painel/Common";
import { today, validMonth } from "@/lib/dates";
import { dateLabel } from "@/lib/finance";
import { saveDeposit } from "@/lib/finance-actions";
import { allGoals, monthMovements, monthlyTotals } from "@/lib/finance-data";
import { formatKz, sum } from "@/lib/money";

export const metadata: Metadata = { title: "Poupanças" };

export default async function Page({ searchParams }: { searchParams: Promise<{ mes?: string; editar?: string; ok?: string }> }) {
  const { mes, editar, ok } = await searchParams;
  const month = validMonth(mes);
  const [list, goals, totals] = await Promise.all([monthMovements(month, "poupanca"), allGoals(), monthlyTotals()]);
  const editing = list.find((m) => m.id === editar);
  const saved = sum(totals.filter((t) => t.kind === "poupanca").map((t) => t.total));

  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">Poupanças</h1>
      <p>Saldo poupado: <strong className="text-positive-700">{formatKz(saved)}</strong></p>
      <Notice code={ok} />
      <Panel title={editing ? "Alterar depósito" : "Novo depósito"}>
        <ActionForm
          key={editing?.id ?? "novo"} action={saveDeposit} submit="Guardar"
          hidden={editing ? { id: editing.id } : {}}
          fields={[
            { name: "amount", label: "Valor (Kz)", type: "money", value: editing ? formatKz(editing.amount).replace(/\s?Kz$/, "").replace(/\u00a0/g, " ") : "" },
            { name: "date", label: "Data", type: "date", value: editing?.date ?? today() },
            { name: "goalId", label: "Meta (opcional)", type: "select", optional: true, value: editing?.goalId ?? "", options: goals.map((g) => ({ value: g.id, label: g.name })) },
            { name: "description", label: "Descrição (opcional)", optional: true, value: editing?.description === "Poupança" ? "" : editing?.description },
          ]}
        />
        <p className="mt-2 text-xs text-navy-700">O depósito é descontado do saldo atual.</p>
        {editing && <Link href={`/painel/poupancas?mes=${month}`} className="mt-3 block text-center underline">Cancelar</Link>}
      </Panel>
      <Link href="/painel/metas" className="block underline">Criar ou ver objetivos (metas)</Link>
      <MonthNav month={month} path="/painel/poupancas" />
      <Panel title={`Depositado no mês: ${formatKz(sum(list.map((m) => m.amount)))}`}>
        {list.length === 0 && <p className="text-sm text-navy-700">Sem depósitos neste mês.</p>}
        <ul className="divide-y divide-navy-100">
          {list.map((m) => (
            <li key={m.id} className="py-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="min-w-0 break-words font-medium">{m.description}</span>
                <span className="whitespace-nowrap font-semibold tabular-nums">{formatKz(m.amount)}</span>
              </div>
              <p className="text-xs text-navy-700">{goals.find((g) => g.id === m.goalId)?.name ?? "Sem meta"} · {dateLabel(m.date)}</p>
              <div className="flex items-start gap-4">
                <Link href={`/painel/poupancas?mes=${month}&editar=${m.id}`} className="py-1 underline">Alterar</Link>
                <Delete target="movimento" id={m.id} back={`/painel/poupancas?mes=${month}`} label={formatKz(m.amount)} />
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
