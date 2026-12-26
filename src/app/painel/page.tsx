import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/marca/Logo";
import { signOut } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "O meu painel" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const supabase = await createClient();
  if (!supabase) redirect("/entrar");
  // Verificação repetida aqui: não depender apenas do proxy.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");
  const { data: profile, error } = await supabase.from("profiles").select("full_name").maybeSingle();

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <div className="flex items-center justify-between gap-3">
        <Logo />
        <form action={signOut}><button className="rounded-lg border border-navy-100 px-3 py-2 text-sm font-semibold">Sair</button></form>
      </div>
      <h1 className="font-display text-2xl font-extrabold">Olá{profile?.full_name ? `, ${profile.full_name}` : ""}</h1>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-negative-700">Não foi possível ler o seu perfil.</p>}
      <p className="rounded-2xl border border-navy-100 p-4 text-navy-700">
        A sua conta está ativa. Ainda não há dados: o registo de receitas, despesas, orçamento e dívidas chega na Etapa 3.
      </p>
    </main>
  );
}
