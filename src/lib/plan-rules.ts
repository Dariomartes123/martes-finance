export type Plan = "gratuito" | "pago";

/** Um plano pago cuja data já passou conta como gratuito. */
export const effectivePlan = (plan: string | null | undefined, paidUntil: string | null | undefined, today: string): Plan =>
  plan === "pago" && !!paidUntil && paidUntil >= today ? "pago" : "gratuito";
