import { describe, expect, it } from "vitest";
import type { Movement } from "@/lib/finance";
import { byCategory, toCsv, yearReport } from "@/lib/reports";

const m = (kind: Movement["kind"], category: string, amount: number, description = "x") =>
  ({ id: description, kind, category, amount, description, date: "2026-12-01" }) as Movement;

describe("relatórios", () => {
  it("soma o ano sem misturar outros anos", () => {
    const r = yearReport([
      { month: "2026-01", kind: "receita", total: 1000 },
      { month: "2026-01", kind: "despesa", total: 300 },
      { month: "2026-02", kind: "poupanca", total: 100 },
      { month: "2025-01", kind: "receita", total: 999 },
    ], "2026");
    expect([r.income, r.expenses, r.saved, r.result]).toEqual([1000, 300, 100, 600]);
    expect(r.rows[1].result).toBe(-100);
  });
  it("ordena as categorias e calcula o peso", () => {
    expect(byCategory([m("despesa", "Lazer", 100), m("despesa", "Saúde", 300), m("receita", "Salário", 5)]))
      .toEqual([{ category: "Saúde", amount: 300, share: 75 }, { category: "Lazer", amount: 100, share: 25 }]);
  });
  it("o CSV não permite fórmulas e usa vírgula decimal", () => {
    const csv = toCsv([m("despesa", "Outros", 150050, '=HYPERLINK("x")')]);
    expect(csv).toContain(`"'=HYPERLINK(""x"")";1500,50`);
  });
});
