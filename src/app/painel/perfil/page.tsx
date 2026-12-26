import type { Metadata } from "next";
import Link from "next/link";
import { Panel } from "@/components/dashboard/Parts";
import { InstallButton } from "@/components/pwa/InstallButton";
import { signOut } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Perfil" };

const LINKS = [["/painel/relatorios", "Relatórios"], ["/contacto", "Contacto e suporte"], ["/termos", "Termos de utilização"], ["/privacidade", "Política de privacidade"]];

export default async function Page() {
  const { supabase, user } = await requireUser();
  const profile = await supabase.from("profiles").select("full_name").maybeSingle();
  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">Perfil</h1>
      <Panel title={profile.data?.full_name || "A minha conta"}>
        <p className="break-all text-sm text-navy-700">{user.email}</p>
      </Panel>
      <InstallButton />
      <ul className="divide-y divide-navy-100 rounded-2xl border border-navy-100 bg-white">
        {LINKS.map(([href, label]) => <li key={href}><Link href={href} className="flex justify-between p-4"><span>{label}</span><span aria-hidden="true">›</span></Link></li>)}
      </ul>
      <form action={signOut}><button className="w-full rounded-xl border border-navy-100 bg-white px-5 py-3 font-semibold text-negative-700">Terminar sessão</button></form>
    </>
  );
}
