import type { Metadata } from "next";
import Link from "next/link";
import { Goals, Panel } from "@/components/dashboard/Parts";
import { ActionForm } from "@/components/painel/ActionForm";
import { Delete, Notice } from "@/components/painel/Common";
import { today } from "@/lib/dates";
import { saveGoal } from "@/lib/finance-actions";
import { allGoals } from "@/lib/finance-data";
import { formatKz, subtract } from "@/lib/money";

export const metadata: Metadata = { title: "Metas" };

export default async function Page({ searchParams }: { searchParams: Promise<{ editar?: string; ok?: string }> }) {
  const { editar, ok } = await searchParams;
  const goals = await allGoals();
  const editing = goals.find((g) => g.id === editar);
  const now = today();

  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">Metas financeiras</h1>
      <Notice code={ok} />
      <Panel title={editing ? "Alterar meta" : "Nova meta"}>
        <ActionForm
          key={editing?.id ?? "nova"} action={saveGoal} submit="Guardar"
          hidden={editing ? { id: editing.id } : {}}
          fields={[
            { name: "name", label: "Nome da meta", value: editing?.name },
            { name: "amount", label: "Valor pretendido (Kz)", type: "money", value: editing ? formatKz(editing.target).replace(/\s?Kz$/, "").replace(/\u00a0/g, " ") : "" },
            { name: "date", label: "Prazo", type: "date", value: editing?.deadline },
          ]}
        />
        {editing && <Link href="/painel/metas" className="mt-3 block text-center underline">Cancelar</Link>}
      </Panel>
      <Link href="/painel/poupancas" className="block underline">Fazer um depósito</Link>
      {goals.length === 0 && <p className="text-sm text-navy-700">Ainda não tem metas.</p>}
      {goals.map((g) => (
        <Panel key={g.id} title={g.name}>
          <Goals goals={[g]} />
          {g.saved >= g.target
            ? <p className="mt-2 text-sm font-semibold text-positive-700">Meta alcançada</p>
            : <p className={`mt-2 text-sm ${g.deadline < now ? "font-semibold text-negative-700" : ""}`}>
                {g.deadline < now ? "Prazo ultrapassado. " : ""}Faltam {formatKz(subtract(g.target, g.saved))}
              </p>}
          <div className="mt-2 flex items-start gap-4 text-sm">
            <Link href={`/painel/metas?editar=${g.id}`} className="py-1 underline">Alterar</Link>
            <Delete target="meta" id={g.id} back="/painel/metas" label="meta (os depósitos mantêm-se)" />
          </div>
        </Panel>
      ))}
    </>
  );
}
