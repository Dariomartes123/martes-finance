import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { SUPPORT_EMAIL, SUPPORT_PHONES } from "@/lib/contacto";

export const metadata: Metadata = { title: "Política de privacidade" };

export default function Page() {
  return (
    <LegalPage title="Política de privacidade" draft sections={[
      ["Responsável pelo tratamento", `Dário Francisco Martes, NIF [NIF], [morada].\nContacto para privacidade: ${SUPPORT_EMAIL}\nTelefone: ${SUPPORT_PHONES}`],
      ["Lei aplicável", "Lei n.º 22/11, de 17 de Junho (Protecção de Dados Pessoais). Autoridade: Agência de Protecção de Dados (APD). [Número da notificação ou autorização junto da APD]."],
      ["Dados que tratamos", "Nome, email e palavra-passe (guardada apenas em forma cifrada de sentido único); receitas, despesas, orçamentos, dívidas, nomes de credores, poupanças e metas que introduzir; o plano (gratuito ou pago) e a data de validade; registos técnicos de acesso, como endereço IP e data."],
      ["Para quê e com que fundamento", "Prestar o serviço que pediu, proteger a conta e responder a pedidos de suporte, com base no seu consentimento e na execução destes termos. Não vendemos dados nem mostramos publicidade."],
      ["Quem trata dados por nossa conta", "Supabase (autenticação e base de dados, alojada em Paris, França) e Vercel (alojamento do site, que pode tratar pedidos noutros países). [Serviço de email, quando definido]. Isto implica transferência internacional de dados."],
      ["Administração", "A área de administração mostra o nome, o email, a data de registo e o plano de cada conta, para gerir os planos. Não mostra registos financeiros."],
      ["Cookies", "Apenas os necessários para manter a sessão e recuperar a palavra-passe. Não usamos cookies de publicidade nem de análise."],
      ["Conservação", "Enquanto a conta existir. Ao eliminar a conta em Perfil, os registos são apagados da base de dados de imediato; eventuais cópias de segurança expiram em [prazo]."],
      ["Os seus direitos", "Acesso, rectificação, eliminação, oposição e limitação. Em Perfil pode descarregar todos os dados e eliminar a conta. Pode apresentar queixa à APD."],
      ["Segurança e incidentes", "Cada conta só acede aos seus registos. Nenhum sistema é totalmente seguro; em caso de violação de dados, informaremos a APD e os titulares nos termos da lei."],
    ]} />
  );
}
