"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { monthLabel } from "@/lib/finance";
import { type Cents, formatKz } from "@/lib/money";

type Point = { month: string; income: Cents; expenses: Cents };

export function CashflowChart({ data }: { data: Point[] }) {
  return (
    <>
      <div className="h-64 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: 0, right: 0, top: 8 }}>
            <CartesianGrid vertical={false} stroke="#e6ebf5" />
            <XAxis dataKey="month" tickFormatter={monthLabel} tickLine={false} axisLine={false} fontSize={12} />
            {/* Os eixos mostram milhares de kwanzas (os dados estão em cêntimos). */}
            <YAxis width={40} tickFormatter={(v: number) => (v >= 100_000_000 ? `${v / 100_000_000}M` : `${v / 100_000}k`)} tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip formatter={(v) => formatKz(Number(v))} labelFormatter={(m) => monthLabel(String(m))} />
            <Legend />
            <Bar dataKey="income" name="Receitas" fill="#1aa56c" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="expenses" name="Despesas" fill="#0b1f4d" radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Receitas e despesas por mês</caption>
        <thead><tr><th>Mês</th><th>Receitas</th><th>Despesas</th></tr></thead>
        <tbody>
          {data.map((p) => (
            <tr key={p.month}><th>{monthLabel(p.month)}</th><td>{formatKz(p.income)}</td><td>{formatKz(p.expenses)}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
