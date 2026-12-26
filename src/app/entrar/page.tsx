import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { signIn } from "@/lib/auth/actions";

export const metadata: Metadata = { title: "Iniciar sessão" };

export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  return (
    <AuthShell title="Iniciar sessão">
      {erro === "ligacao" && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-negative-700">
          A ligação expirou ou foi aberta noutro navegador. Se acabou de confirmar a conta, inicie sessão; caso contrário, peça uma nova.
        </p>
      )}
      <AuthForm action={signIn} submit="Entrar" fields={[
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Palavra-passe", type: "password", autoComplete: "current-password" },
      ]} />
      <Link href="/recuperar" className="text-center underline underline-offset-4">Esqueci-me da palavra-passe</Link>
      <Link href="/registar" className="text-center underline underline-offset-4">Criar conta</Link>
    </AuthShell>
  );
}
