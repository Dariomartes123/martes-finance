"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/painel", label: "Início", also: [], icon: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10" },
  { href: "/painel/movimentos", label: "Movimentos", also: ["/painel/receitas", "/painel/despesas", "/painel/dividas", "/painel/poupancas"], icon: "M7 4v15m0 0-4-4m4 4 4-4M17 20V5m0 0-4 4m4-4 4 4" },
  { href: "/painel/orcamento", label: "Orçamento", also: [], icon: "M12 3a9 9 0 1 0 9 9h-9V3ZM15 3.5A9 9 0 0 1 20.5 9H15V3.5Z" },
  { href: "/painel/metas", label: "Metas", also: [], icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0-4v-1" },
  { href: "/painel/perfil", label: "Perfil", also: ["/painel/relatorios", "/painel/admin", "/painel/plano"], icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 3.5-6 8-6s8 2 8 6" },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Navegação da aplicação" className="fixed inset-x-0 bottom-0 z-30 border-t border-navy-100 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {ITEMS.map(({ href, label, also, icon }) => {
          const active = path === href || also.includes(path);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined} className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${active ? "font-bold text-positive-700" : "text-navy-700"}`}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
