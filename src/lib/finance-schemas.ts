import { z } from "zod";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "./finance";
import { parseKz } from "./money";

/** 100 mil milhões de Kz. Deixa margem para somar muitos registos sem perder precisão. */
const MAX = 10_000_000_000_000;

export const amount = z.string().transform((text, ctx) => {
  const cents = parseKz(text);
  if (cents === null || cents <= 0 || cents > MAX) {
    ctx.addIssue({ code: "custom", message: "Introduza um valor maior que zero, por exemplo 1500 ou 1500,50." });
    return z.NEVER;
  }
  return cents;
});
const date = z.iso.date("Introduza uma data válida.")
  .refine((d) => d >= "2000-01-01" && d <= "2100-12-31", "Data fora do intervalo permitido.");
const description = z.string().trim().max(160, "Descrição demasiado longa.");
export const id = z.uuid("Registo inválido.");

export const movementSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("receita"), category: z.enum(INCOME_CATEGORIES, "Escolha uma categoria."), amount, date, description }),
  z.object({ kind: z.literal("despesa"), category: z.enum(EXPENSE_CATEGORIES, "Escolha uma categoria."), amount, date, description }),
]);
export const goalSchema = z.object({
  name: z.string().trim().min(1, "Introduza o nome da meta.").max(80, "Nome demasiado longo."),
  amount,
  date,
});
export const depositSchema = z.object({
  amount,
  date,
  description,
  goalId: z.union([z.literal(""), id]).transform((v) => v || null),
});
export const debtSchema = z.object({
  creditor: z.string().trim().min(1, "Introduza o nome do credor.").max(80, "Nome demasiado longo."),
  amount,
  date,
});
export const paymentSchema = z.object({ debtId: id, amount, date });
export const monthSchema = z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/, "Mês inválido.");
