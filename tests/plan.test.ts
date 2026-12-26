import { describe, expect, it } from "vitest";
import { effectivePlan } from "../src/lib/plan-rules";

describe("plano em vigor", () => {
  it("pago só até à data indicada, inclusive", () => {
    expect(effectivePlan("pago", "2026-12-31", "2026-12-31")).toBe("pago");
    expect(effectivePlan("pago", "2026-12-31", "2027-01-01")).toBe("gratuito");
    expect(effectivePlan("pago", null, "2026-01-01")).toBe("gratuito");
    expect(effectivePlan(undefined, undefined, "2026-01-01")).toBe("gratuito");
  });
});
