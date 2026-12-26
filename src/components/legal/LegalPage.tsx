import Link from "next/link";
import { Logo } from "@/components/marca/Logo";

export function LegalPage({ title, draft, sections }: { title: string; draft?: boolean; sections: [string, string][] }) {
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-6">
      <Logo />
      <h1 className="font-display text-2xl font-extrabold">{title}</h1>
      {draft && (
        <p role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Rascunho para revisão jurídica. Os campos entre [parênteses] ainda têm de ser preenchidos.
        </p>
      )}
      {sections.map(([heading, text]) => (
        <section key={heading}>
          <h2 className="font-display font-bold text-navy-900">{heading}</h2>
          <p className="mt-1 whitespace-pre-line text-navy-700">{text}</p>
        </section>
      ))}
      <Link href="/" className="block underline underline-offset-4">Voltar ao início</Link>
    </main>
  );
}
