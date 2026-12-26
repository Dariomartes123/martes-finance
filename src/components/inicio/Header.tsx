import Link from "next/link";
import { Logo } from "@/components/marca/Logo";

const LINKS = [
  ["#plataforma", "Plataforma"],
  ["#beneficios", "Benefícios"],
  ["#funcionalidades", "Funcionalidades"],
  ["#assistente", "Assistente"],
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-navy-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Logo />
        <nav aria-label="Principal" className="hidden gap-6 text-sm lg:flex">
          {LINKS.map(([href, label]) => <a key={href} href={href} className="hover:text-positive-700">{label}</a>)}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/entrar" className="rounded-lg px-4 py-2 text-sm font-semibold">Iniciar sessão</Link>
          <Link href="/registar" className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white">Criar conta</Link>
        </div>
        <details className="group relative lg:hidden">
          <summary className="cursor-pointer list-none rounded-lg border border-navy-100 px-3 py-2 text-sm font-semibold">Menu</summary>
          <nav aria-label="Menu móvel" className="absolute right-0 mt-2 flex w-56 flex-col rounded-xl border border-navy-100 bg-white p-2 shadow-xl">
            {LINKS.map(([href, label]) => <a key={href} href={href} className="rounded-lg px-3 py-2.5">{label}</a>)}
            <Link href="/entrar" className="rounded-lg px-3 py-2.5 font-semibold">Iniciar sessão</Link>
            <Link href="/registar" className="rounded-lg bg-navy-900 px-3 py-2.5 font-semibold text-white">Criar conta</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
