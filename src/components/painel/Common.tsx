import Link from "next/link";
import { removeRecord } from "@/lib/finance-actions";
import { monthLabel } from "@/lib/finance";
import { shiftMonth } from "@/lib/dates";

export function Delete({ target, id, back, label }: { target: string; id: string; back: string; label: string }) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer py-1 text-negative-700">Apagar</summary>
      <form action={removeRecord}>
        <input type="hidden" name="target" value={target} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="back" value={back} />
        <button className="mt-1 rounded-lg bg-negative-700 px-3 py-2 font-semibold text-white">Confirmar: apagar {label}</button>
      </form>
    </details>
  );
}

const NOTICES: Record<string, string> = { apagado: "Registo apagado.", alterado: "Alterações guardadas.", falhou: "Não foi possível apagar." };

export function Notice({ code }: { code?: string }) {
  const text = code ? NOTICES[code] : undefined;
  if (!text) return null;
  const bad = code === "falhou";
  return <p role={bad ? "alert" : "status"} className={`rounded-xl p-3 text-sm ${bad ? "bg-red-50 text-negative-700" : "bg-green-50 text-positive-700"}`}>{text}</p>;
}

export function MonthNav({ month, path }: { month: string; path: string }) {
  const link = "rounded-lg border border-navy-100 bg-white px-4 py-2";
  return (
    <nav aria-label="Mês" className="flex items-center justify-between gap-3">
      <Link className={link} href={`${path}?mes=${shiftMonth(month, -1)}`} aria-label="Mês anterior">‹</Link>
      <span className="font-semibold">{monthLabel(month)} {month.slice(0, 4)}</span>
      <Link className={link} href={`${path}?mes=${shiftMonth(month, 1)}`} aria-label="Mês seguinte">›</Link>
    </nav>
  );
}
