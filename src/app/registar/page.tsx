import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { signUp } from "@/lib/auth/actions";

export const metadata: Metadata = { title: "Criar conta" };

export default function Page() {
  return (
    <AuthShell title="Criar conta">
      <AuthForm action={signUp} submit="Criar conta" fields={[
        { name: "name", label: "Nome", type: "text", autoComplete: "name" },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Palavra-passe", type: "password", autoComplete: "new-password", hint: "Pelo menos 10 caracteres." },
      ]} />
      <Link href="/entrar" className="text-center underline underline-offset-4">Já tenho conta</Link>
    </AuthShell>
  );
}
