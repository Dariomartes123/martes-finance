import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { requestReset } from "@/lib/auth/actions";

export const metadata: Metadata = { title: "Recuperar palavra-passe" };

export default function Page() {
  return (
    <AuthShell title="Recuperar palavra-passe">
      <AuthForm action={requestReset} submit="Enviar ligação" fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]} />
      <Link href="/entrar" className="text-center underline underline-offset-4">Voltar</Link>
    </AuthShell>
  );
}
