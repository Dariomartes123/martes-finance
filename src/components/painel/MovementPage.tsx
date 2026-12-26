import Link from "next/link";
import { Panel } from "@/components/dashboard/Parts";
import { today, validMonth } from "@/lib/dates";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, dateLabel } from "@/lib/finance";
import { saveMovement } from "@/lib/finance-actions";
import { monthMovements } from "@/lib/finance-data";
import { formatKz, sum } from "@/lib/money";
import { ActionForm } from "./ActionForm";
import { Delete, MonthNav, Notice } from "./Common";

export type Search = Promise<{ mes?: string; editar?: string; ok?: string }>;

export async function MovementPage({ kind, searchParams }: { kind: "receita" | "despesa"; searchParams: Search }) {
  const { mes, editar, ok } = await searchParams;
  const month = validMonth(mes);
  const list = await monthMovements(month, kind);
  const editing = list.find((m) => m.id === editar && !m.linked);
  const path = `/painel/${kind}s`;
  const title = kind === "receita" ? "Receitas" : "Despesas";

  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">{title}</h1>
      <Notice code={ok} />
      <Panel title={editing ? `Alterar ${kind}` : `Nova ${kind}`}>
        <ActionForm
          key={editing?.id ?? "novo"} action={saveMovement} submit="Guardar"
          hidden={{ kind, ...(editing ? { id: editing.id } : {}) }}
          fields={[
            { name: "amount", label: "Valor (Kz)", type: "money", value: editing ? formatKz(editing.amount).replace(/\s?Kz$/, "").replace(/\u00a0/g, " ") : "" },
            { name: "category", label: "Categoria", type: "select", options: kind === "receita" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES, value: editing?.category },
            { name: "date", label: "Data", type: "date", value: editing?.date ?? today() },
            { name: "description", label: "Descrição (opcional)", optional: true, value: editing?.description },
          ]}
        />
        {editing && <Link href={`${path}?mes=${month}`} className="mt-3 block text-center underline">Cancelar</Link>}
      </Panel>
      <MonthNav month={month} path={path} />
      <Panel title={`Total do mês: ${formatKz(sum(list.map((m) => m.amount)))}`}>
        {list.length === 0 && <p className="text-sm text-navy-700">Ainda não há {title.toLowerCase()} neste mês.</p>}
        <ul className="divide-y divide-navy-100">
          {list.map((m) => (
            <li key={m.id} className="py-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="min-w-0 break-words font-medium">{m.description}</span>
                <span className="whitespace-nowrap font-semibold tabular-nums">{formatKz(m.amount)}</span>
              </div>
              <p className="text-xs text-navy-700">{m.category} · {dateLabel(m.date)}</p>
              {m.linked ? (
                <Link href="/painel/dividas" className="text-xs underline">Gerir em Dívidas</Link>
              ) : (
                <div className="flex items-start gap-4">
                  <Link href={`${path}?mes=${month}&editar=${m.id}`} className="py-1 underline">Alterar</Link>
                  <Delete target="movimento" id={m.id} back={`${path}?mes=${month}`} label={formatKz(m.amount)} />
                </div>
              )}
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
