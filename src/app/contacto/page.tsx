import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Contacto e suporte" };

const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "[email de suporte a definir]";

export default function Page() {
  return (
    <LegalPage title="Contacto e suporte" sections={[
      ["Falar connosco", `Email: ${email}\nIndique o que estava a fazer, o ecrã e a hora em que o problema aconteceu.`],
      ["Nunca envie", "Palavras-passe, códigos de confirmação, dados bancários ou capturas com informação financeira de outras pessoas."],
      ["Palavra-passe esquecida", "Na página de início de sessão, escolha «Esqueci-me da palavra-passe» e abra a ligação no mesmo navegador."],
      ["Os seus dados", "Para aceder, corrigir ou eliminar os seus dados ou a sua conta, escreva para o email acima a partir do email da conta."],
      ["Versão beta", "A plataforma está em fase de testes. Pode ter falhas; guarde cópia dos registos importantes (Relatórios > Descarregar CSV)."],
    ]} />
  );
}
