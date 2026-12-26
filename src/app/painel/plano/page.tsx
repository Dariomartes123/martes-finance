import type { Metadata } from "next";
import { Panel } from "@/components/dashboard/Parts";
import { SUPPORT_EMAIL, SUPPORT_PHONES } from "@/lib/contacto";
import { formatKz } from "@/lib/money";
import { EXPRESS_PHONE, IBAN, PRICE_CENTS } from "@/lib/pagamento";
import { myAccount } from "@/lib/plan";

export const metadata: Metadata = { title: "Plano" };

export default async function Page() {
  const { plan, paidUntil, user } = await myAccount();
  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">O meu plano</h1>
      <Panel title={plan === "pago" ? `Pago, até ${paidUntil}` : "Gratuito"}>
        <p className="text-sm text-navy-700">O plano Gratuito inclui tudo o que a aplicação faz hoje.</p>
      </Panel>
      <Panel title={`Plano Pago: ${formatKz(PRICE_CENTS)} por mês`}>
        <p className="text-sm font-semibold text-negative-700">As funcionalidades extra ainda estão em desenvolvimento. Neste momento, pagar não acrescenta nada à sua conta além do estado «Pago».</p>
        <p className="mt-3 text-sm text-navy-700">IBAN para transferência:</p>
        <p className="select-all font-display font-bold tabular-nums">{IBAN}</p>
        <p className="mt-3 text-sm text-navy-700">Ou por Multicaixa Express, para o número:</p>
        <p className="select-all font-display font-bold tabular-nums">{EXPRESS_PHONE}</p>
        <p className="mt-3 text-sm text-navy-700">
          Envie o comprovativo para <span className="break-all">{SUPPORT_EMAIL}</span> ({SUPPORT_PHONES}), indicando o email da sua conta: <span className="break-all">{user.email}</span>. A ativação é feita manualmente depois de confirmado o pagamento.
        </p>
      </Panel>
    </>
  );
}
