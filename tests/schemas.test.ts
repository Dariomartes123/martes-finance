import { describe, expect, it } from "vitest";
import { lastDay, shiftMonth, today, validMonth } from "@/lib/dates";
import { movementSchema } from "@/lib/finance-schemas";

const base = { kind: "despesa", category: "Lazer", amount: "1 500,50", date: "2026-12-26", description: "" };

describe("validação de movimentos", () => {
  it("converte o valor em cêntimos", () => {
    expect(movementSchema.parse(base).amount).toBe(150050);
  });
  it("recusa zero, data impossível e categoria errada", () => {
    for (const bad of [{ amount: "0" }, { date: "2026-02-30" }, { category: "Salário" }]) {
      expect(movementSchema.safeParse({ ...base, ...bad }).success).toBe(false);
    }
  });
});

describe("datas", () => {
  it("usa o fuso de Angola e atravessa o ano", () => {
    expect(today(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(lastDay("2028-02")).toBe("2028-02-29");
    expect(validMonth("2026-13")).toMatch(/^\d{4}-\d{2}$/);
  });
});
