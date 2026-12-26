import Link from "next/link";
import { Logo } from "@/components/marca/Logo";

const wrap = "mx-auto max-w-6xl px-4";
const h2 = "font-display text-2xl font-extrabold text-navy-900 sm:text-3xl";

export function Hero() {
  return (
    <section id="plataforma" className="bg-navy-950 text-white">
      <div className={`${wrap} py-16 sm:py-24`}>
        <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-6xl">
          A inteligência financeira ao alcance de <span className="text-positive-300">todos</span>.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-navy-100">
          Uma plataforma para organizar o seu dinheiro em kwanzas: rendimentos, despesas, orçamento, dívidas e poupança num só lugar.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/registar" className="rounded-xl bg-white px-6 py-3 text-center font-semibold text-navy-900">Criar conta</Link>
          <Link href="/entrar" className="rounded-xl border border-white/40 px-6 py-3 text-center font-semibold">Iniciar sessão</Link>
          <Link href="/demonstracao" className="px-6 py-3 text-center font-semibold text-positive-300 underline underline-offset-4">Ver demonstração</Link>
        </div>
        <p className="mt-6 text-sm text-navy-100">Em desenvolvimento: o assistente financeiro ainda não está disponível.</p>
      </div>
    </section>
  );
}

const BENEFITS = [
  ["Saber para onde vai o dinheiro", "Veja as despesas por categoria e perceba onde pode ajustar."],
  ["Planear o mês", "Defina um orçamento e compare o previsto com o realizado."],
  ["Sair das dívidas", "Acompanhe o que já pagou, o que falta e as datas de vencimento."],
  ["Criar o hábito de poupar", "Dê um nome e um prazo a cada objetivo e siga o progresso."],
];

const FEATURES = [
  ["Receitas", "Salário, rendimentos extras e outras entradas."],
  ["Despesas", "Da alimentação à educação, organizadas por categoria."],
  ["Orçamento", "Valores por categoria e saldo disponível."],
  ["Dívidas", "Credor, valor pago, saldo pendente e vencimento."],
  ["Poupanças", "Depósitos e saldo poupado."],
  ["Metas", "Valor pretendido, prazo e percentagem atingida."],
];

export function Benefits() {
  return (
    <section id="beneficios" className={`${wrap} scroll-mt-20 py-16`}>
      <h2 className={h2}>O que ganha com a plataforma</h2>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2">
        {BENEFITS.map(([title, text]) => (
          <li key={title} className="border-l-4 border-positive-500 pl-4">
            <h3 className="font-display font-bold">{title}</h3>
            <p className="mt-1 text-navy-700">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Features() {
  return (
    <section id="funcionalidades" className="scroll-mt-20 bg-navy-50 py-16">
      <div className={wrap}>
        <h2 className={h2}>Funcionalidades principais</h2>
        <p className="mt-2 text-navy-700">Planeadas para a versão 1 e disponibilizadas por etapas.</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([title, text]) => (
            <li key={title} className="rounded-2xl border border-navy-100 bg-white p-5">
              <h3 className="font-display font-bold text-navy-900">{title}</h3>
              <p className="mt-1 text-sm text-navy-700">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Assistant() {
  return (
    <section id="assistente" className={`${wrap} scroll-mt-20 py-16`}>
      <div className="rounded-3xl bg-navy-900 p-6 text-white sm:p-10">
        <p className="text-sm font-semibold text-positive-300">Em breve</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">Assistente financeiro</h2>
        <p className="mt-3 max-w-2xl text-navy-100">
          Um assistente para explicar conceitos e ajudar a compreender os seus números, em português. Ainda não está implementado e não substituirá aconselhamento financeiro profissional.
        </p>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-navy-100">
      <div className={`${wrap} space-y-4 py-10 text-sm text-navy-700`}>
        <Logo />
        <p>Plataforma de gestão financeira pessoal e educação financeira, pensada para Angola.</p>
        <p>A MARTES FINANCE não é um banco, não guarda dinheiro e não presta consultoria de investimento.</p>
        <nav aria-label="Informações legais e apoio" className="flex flex-wrap gap-4 underline underline-offset-4">
          <Link href="/contacto">Contacto e suporte</Link>
          <Link href="/termos">Termos de utilização</Link>
          <Link href="/privacidade">Política de privacidade</Link>
        </nav>
        <p>© 2026 MARTES FINANCE</p>
      </div>
    </footer>
  );
}
