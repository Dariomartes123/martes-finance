import Link from "next/link";
import { BottomNav } from "@/components/painel/BottomNav";
import { Logo } from "@/components/marca/Logo";
import { signOut } from "@/lib/auth/actions";

const NAV = [["/painel", "Resumo"], ["/painel/receitas", "Receitas"], ["/painel/despesas", "Despesas"], ["/painel/orcamento", "Orçamento"], ["/painel/dividas", "Dívidas"], ["/painel/poupancas", "Poupanças"], ["/painel/metas", "Metas"], ["/painel/relatorios", "Relatórios"], ["/painel/perfil", "Perfil"]];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-navy-50">
      <header className="bg-navy-950 text-white">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <Logo inverted />
            <form action={signOut}><button className="rounded-lg border border-white/30 px-3 py-2 text-sm font-semibold">Sair</button></form>
          </div>
          <nav aria-label="Painel" className="mt-2 hidden flex-wrap gap-1 text-sm md:flex">
            {NAV.map(([href, label]) => <Link key={href} href={href} className="rounded-lg px-3 py-2 hover:bg-white/10">{label}</Link>)}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-4 px-4 pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-5">{children}</main>
      <BottomNav />
    </div>
  );
}
