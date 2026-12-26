import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { updatePassword } from "@/lib/auth/actions";

export const metadata: Metadata = { title: "Nova palavra-passe" };

export default function Page() {
  return (
    <AuthShell title="Nova palavra-passe">
      <AuthForm action={updatePassword} submit="Guardar" fields={[
        { name: "password", label: "Nova palavra-passe", type: "password", autoComplete: "new-password", hint: "Pelo menos 10 caracteres." },
        { name: "confirm", label: "Repetir palavra-passe", type: "password", autoComplete: "new-password" },
      ]} />
      <Link href="/painel" className="text-center underline underline-offset-4">Ir para o painel</Link>
    </AuthShell>
  );
}
