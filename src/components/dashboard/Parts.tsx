import { type Cents, formatKz, percent } from "@/lib/money";
import { type Goal, type Movement, type budgetSummary, type Debt, dateLabel, debtRemaining } from "@/lib/finance";

export function Panel({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4 rounded-2xl border border-navy-100 bg-white p-4 sm:p-5">
      <h2 className="mb-3 font-display font-bold text-navy-900">{title}</h2>
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, tone = "neutral", featured = false }: { label: string; value: Cents; hint: string; tone?: "neutral" | "positive"; featured?: boolean }) {
  const soft = featured ? "text-navy-100" : "text-navy-700";
  const color = featured ? "text-3xl text-white" : `${formatKz(value).length > 14 ? "text-sm" : "text-base"} sm:text-xl ${tone === "positive" ? "text-positive-700" : "text-navy-950"}`;
  return (
    <div className={`min-w-0 rounded-2xl border p-4 ${featured ? "border-navy-900 bg-navy-900 min-[360px]:col-span-2" : "border-navy-100 bg-white"}`}>
      <p className={`text-sm ${soft}`}>{label}</p>
      <p className={`mt-1 font-display font-extrabold tabular-nums [overflow-wrap:anywhere] ${color}`}>{formatKz(value)}</p>
      <p className={`text-xs ${soft}`}>{hint}</p>
    </div>
  );
}

function Bar({ value, label, over = false }: { value: number; label: string; over?: boolean }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.min(value, 100)} aria-valuemin={0} aria-valuemax={100} aria-valuetext={`${value}%`} className="h-2 overflow-hidden rounded-full bg-navy-100">
      <div className={`h-full ${over ? "bg-negative-700" : "bg-positive-500"}`} style={{ width: `${Math.min(value, 100)}%` }} />
    </div>
  );
}

export function Budget({ summary }: { summary: ReturnType<typeof budgetSummary> }) {
  const over = summary.available < 0;
  return (
    <>
      <p className={`mb-4 text-sm font-semibold ${over ? "text-negative-700" : "text-positive-700"}`}>
        {over ? `Orçamento ultrapassado em ${formatKz(-summary.available)}` : `Disponível: ${formatKz(summary.available)}`}
      </p>
      {summary.spent > summary.rows.reduce((t, r) => t + r.spent, 0) && (
        <p className="-mt-2 mb-4 text-xs text-navy-700">
          Inclui {formatKz(summary.spent - summary.rows.reduce((t, r) => t + r.spent, 0))} gastos em categorias sem orçamento.
        </p>
      )}
      <ul className="space-y-3">
        {summary.rows.map((row) => (
          <li key={row.category}>
            <div className="flex justify-between gap-2 text-sm">
              <span>{row.category}{row.spent > row.planned && <strong className="text-negative-700"> · acima</strong>}</span>
              <span className="tabular-nums">{percent(row.spent, row.planned)}%</span>
            </div>
            <Bar label={row.category} value={percent(row.spent, row.planned)} over={row.spent > row.planned} />
            <p className="mt-0.5 text-xs text-navy-700">{formatKz(row.spent)} de {formatKz(row.planned)}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Goals({ goals }: { goals: Goal[] }) {
  return (
    <ul className="space-y-4">
      {goals.map((g) => (
        <li key={`${g.name}-${g.deadline}-${g.target}`}>
          <div className="flex justify-between gap-2 text-sm font-semibold"><span>{g.name}</span><span>{percent(g.saved, g.target)}%</span></div>
          <Bar label={g.name} value={percent(g.saved, g.target)} />
          <p className="mt-0.5 text-xs text-navy-700">{formatKz(g.saved)} de {formatKz(g.target)} · até {dateLabel(g.deadline)}</p>
        </li>
      ))}
    </ul>
  );
}

export function Debts({ debts }: { debts: Debt[] }) {
  return (
    <ul className="divide-y divide-navy-100">
      {debts.map((d) => (
        <li key={`${d.creditor}-${d.dueDate}-${d.initial}`} className="py-2 text-sm">
          <div className="flex justify-between gap-2"><span className="font-semibold">{d.creditor}</span><span className="tabular-nums">{formatKz(debtRemaining(d))}</span></div>
          <p className="text-xs text-navy-700">Pago {formatKz(d.paid)} de {formatKz(d.initial)} · vence {dateLabel(d.dueDate)}</p>
        </li>
      ))}
    </ul>
  );
}

export function Movements({ movements }: { movements: Movement[] }) {
  return (
    <ul className="divide-y divide-navy-100">
      {movements.map((m) => (
        <li key={m.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
          <div className="min-w-0">
            <p className="truncate font-medium">{m.description}</p>
            <p className="text-xs text-navy-700">{m.category} · {dateLabel(m.date)}</p>
          </div>
          <span className={`whitespace-nowrap font-semibold tabular-nums ${m.kind === "receita" ? "text-positive-700" : ""}`}>
            {m.kind === "receita" ? "+" : "−"} {formatKz(m.amount)}
          </span>
        </li>
      ))}
    </ul>
  );
}
