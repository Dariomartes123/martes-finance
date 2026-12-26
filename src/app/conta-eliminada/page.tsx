import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/marca/Logo";

export const metadata: Metadata = { title: "Conta eliminada" };

export default function Page() {
  return (
    <main className="mx-auto max-w-md space-y-5 px-4 py-6">
      <Logo />
      <h1 className="font-display text-2xl font-extrabold">Conta eliminada</h1>
      <p className="text-navy-700">A sua conta e os seus registos foram apagados.</p>
      <Link href="/" className="block underline underline-offset-4">Voltar ao início</Link>
    </main>
  );
}
