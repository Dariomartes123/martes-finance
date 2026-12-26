import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("Introduza um email válido."));
const newPassword = z
  .string()
  .min(10, "A palavra-passe deve ter pelo menos 10 caracteres.")
  .max(72, "A palavra-passe deve ter no máximo 72 caracteres.");

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Introduza o seu nome.").max(80, "Nome demasiado longo."),
  email,
  password: newPassword,
});
export const signInSchema = z.object({ email, password: z.string().min(1, "Introduza a palavra-passe.").max(72) });
export const resetSchema = z.object({ email });
export const updatePasswordSchema = z
  .object({ password: newPassword, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: "As palavras-passe não coincidem.", path: ["confirm"] });
