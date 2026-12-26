import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Panel } from "@/components/dashboard/Parts";
import { PlanForm } from "@/components/painel/PlanForm";
import { today } from "@/lib/dates";
import { myAccount } from "@/lib/plan";
import { effectivePlan } from "@/lib/plan-rules";

export const metadata: Metadata = { title: "Administração" };

type Row = { id: string; email: string; full_name: string; created_at: string; confirmed: boolean; plan: string; paid_until: string | null };

export default async function Page() {
  const { supabase, isAdmin } = await myAccount();
  if (!isAdmin) notFound();
  const { data, error } = await supabase.rpc("admin_list_users");
  if (error) throw new Error("Falha ao listar utilizadores");
  const users = data as Row[];
  const paid = users.filter((u) => effectivePlan(u.plan, u.paid_until, today()) === "pago").length;
  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">Administração</h1>
      <p className="text-sm text-navy-700">{users.length} {users.length === 1 ? "conta" : "contas"}, {paid} com plano pago ativo. Os registos financeiros não aparecem aqui.</p>
      {users.map((u) => (
        <Panel key={u.id} title={u.full_name || "Sem nome"}>
          <p className="break-all text-sm text-navy-700">{u.email}</p>
          <p className="text-xs text-navy-700">Desde {u.created_at.slice(0, 10)}{u.confirmed ? "" : " · email por confirmar"}</p>
          <PlanForm user={u.id} plan={u.plan} paidUntil={u.paid_until ?? ""} />
        </Panel>
      ))}
    </>
  );
}
