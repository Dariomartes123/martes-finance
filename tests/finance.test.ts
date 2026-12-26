import { describe, expect, it } from "vitest";
import { formatKz, parseKz, percent, sum } from "@/lib/money";
import { budgetSummary, debtRemaining, latest, pendingDebt, totals } from "@/lib/finance";
import { DEMO_CURRENT_MONTH, demoBudget, demoDebts, demoGoals, demoMovements } from "@/lib/demo-data";

describe("dinheiro", () => {
  it("soma sem erros de arredondamento", () => {
    expect(sum([parseKz("0,1")!, parseKz("0,2")!])).toBe(30);
  });
  it("lê valores escritos pelo utilizador", () => {
    expect(parseKz("1 250,5")).toBe(125050);
    expect(parseKz("1.250,50")).toBe(125050);
    expect(parseKz(formatKz(123456789).replace(" Kz", "").replace("\u00a0Kz", ""))).toBe(123456789);
  });
  it("rejeita valores ambíguos ou inválidos", () => {
    for (const bad of ["", "-5", "1,234", "12.5", "abc", "1e5", "99999999999999999"]) expect(parseKz(bad)).toBeNull();
  });
  it("formata em Kz", () => {
    expect(formatKz(125050)).toBe("1\u00a0250,50\u00a0Kz");
    expect(formatKz(-5)).toBe("−0,05\u00a0Kz");
  });
  it("não arredonda a percentagem para cima", () => {
    expect(percent(999, 1000)).toBe(99);
    expect(percent(5, 0)).toBe(0);
  });
  it("recusa cêntimos fraccionados", () => {
    expect(() => sum([1.5])).toThrow(RangeError);
  });
});

describe("cálculos", () => {
  const t = totals(demoMovements);
  it("o saldo fecha com receitas, despesas e poupança", () => {
    expect(t.balance + t.expenses + t.saved).toBe(t.income);
    expect(t.balance).toBeGreaterThan(0);
  });
  it("as metas não excedem o total poupado", () => {
    expect(sum(demoGoals.map((g) => g.saved))).toBe(t.saved);
  });
  it("calcula dívidas pendentes", () => {
    expect(pendingDebt(demoDebts)).toBe(21_000_000);
    expect(debtRemaining({ creditor: "x", initial: 10, paid: 20, dueDate: "2027-01-01" })).toBe(0);
  });
  it("compara orçamento previsto e realizado", () => {
    const b = budgetSummary(demoBudget, demoMovements, DEMO_CURRENT_MONTH);
    expect(b.planned).toBe(43_500_000);
    expect(b.spent).toBe(43_900_000);
    expect(b.available).toBe(-400_000);
  });
  it("ordena os últimos movimentos do mais recente para o mais antigo", () => {
    const [first, second] = latest(demoMovements, 2);
    expect(first.date >= second.date).toBe(true);
  });
});
