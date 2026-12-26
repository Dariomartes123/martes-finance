import { describe, expect, it } from "vitest";
import { redirectFor, safeNext } from "@/lib/auth/routes";
import { signUpSchema, updatePasswordSchema } from "@/lib/auth/schemas";

describe("acesso", () => {
  it("protege as páginas privadas", () => {
    expect(redirectFor("/painel", false)).toBe("/entrar");
    expect(redirectFor("/painel/x", false)).toBe("/entrar");
    expect(redirectFor("/entrar", true)).toBe("/painel");
    expect(redirectFor("/demonstracao", false)).toBeNull();
  });
  it("não redireciona para outros sites", () => {
    expect(safeNext("https://exemplo.com")).toBe("/painel");
    expect(safeNext("//exemplo.com")).toBe("/painel");
  });
});

describe("validação", () => {
  it("normaliza o email e exige palavra-passe longa", () => {
    expect(signUpSchema.parse({ name: " Ana ", email: " ANA@Exemplo.com ", password: "1234567890" }).email).toBe("ana@exemplo.com");
    expect(signUpSchema.safeParse({ name: "Ana", email: "ana@exemplo.com", password: "curta" }).success).toBe(false);
  });
  it("exige que as palavras-passe coincidam", () => {
    expect(updatePasswordSchema.safeParse({ password: "1234567890", confirm: "1234567891" }).success).toBe(false);
  });
});
