import type { Metadata } from "next";
import Link from "next/link";
import { Panel } from "@/components/dashboard/Parts";
import { ActionForm } from "@/components/painel/ActionForm";
import { Delete, Notice } from "@/components/painel/Common";
import { today } from "@/lib/dates";
import { dateLabel, debtRemaining, pendingDebt } from "@/lib/finance";
import { payDebt, saveDebt } from "@/lib/finance-actions";
import { allDebts } from "@/lib/finance-data";
import { formatKz } from "@/lib/money";

export const metadata: Metadata = { title: "Dívidas" };

export default async function Page({ searchParams }: { searchParams: Promise<{ editar?: string; ok?: string }> }) {
  const { editar, ok } = await searchParams;
  const debts = await allDebts();
  const editing = debts.find((d) => d.id === editar);
  const now = today();

  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">Dívidas</h1>
      <Notice code={ok} />
      <Panel title={editing ? "Alterar dívida" : "Nova dívida"}>
        <ActionForm
          key={editing?.id ?? "nova"} action={saveDebt} submit="Guardar"
          hidden={editing ? { id: editing.id } : {}}
          fields={[
            { name: "creditor", label: "Nome do credor", value: editing?.creditor },
            { name: "amount", label: "Valor inicial (Kz)", type: "money", value: editing ? formatKz(editing.initial).replace(/\s?Kz$/, "").replace(/\u00a0/g, " ") : "" },
            { name: "date", label: "Data de vencimento", type: "date", value: editing?.dueDate },
          ]}
        />
        {editing && <Link href="/painel/dividas" className="mt-3 block text-center underline">Cancelar</Link>}
      </Panel>
      <p className="font-semibold">Total pendente: {formatKz(pendingDebt(debts))}</p>
      {debts.map((d) => {
        const remaining = debtRemaining(d);
        return (
          <Panel key={d.id} title={d.creditor}>
            <p className="text-sm">Em dívida: <strong>{formatKz(remaining)}</strong></p>
            <p className="text-xs text-navy-700">Pago {formatKz(d.paid)} de {formatKz(d.initial)} · vence {dateLabel(d.dueDate)}</p>
            {remaining === 0 && <p className="mt-1 text-sm font-semibold text-positive-700">Liquidada</p>}
            {remaining > 0 && d.dueDate < now && <p className="mt-1 text-sm font-semibold text-negative-700">Vencida</p>}
            {remaining > 0 && (
              <details className="mt-3">
                <summary className="cursor-pointer rounded-lg border border-navy-100 px-3 py-2 text-sm font-semibold">Registar pagamento</summary>
                <div className="mt-3">
                  <ActionForm action={payDebt} hidden={{ debtId: d.id }} submit="Registar pagamento" fields={[
                    { name: "amount", label: "Valor pago (Kz)", type: "money" },
                    { name: "date", label: "Data", type: "date", value: now },
                  ]} />
                </div>
              </details>
            )}
            {d.payments.length > 0 && (
              <ul className="mt-3 divide-y divide-navy-100 text-sm">
                {d.payments.map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-3 py-2">
                    <span>{dateLabel(p.date)} · {formatKz(p.amount)}</span>
                    <Delete target="pagamento" id={p.id} back="/painel/dividas" label="pagamento" />
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-2 flex items-start gap-4 text-sm">
              <Link href={`/painel/dividas?editar=${d.id}`} className="py-1 underline">Alterar</Link>
              <Delete target="divida" id={d.id} back="/painel/dividas" label="dívida, pagamentos e despesas ligadas" />
            </div>
          </Panel>
        );
      })}
    </>
  );
}
