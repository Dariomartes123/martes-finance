import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { SUPPORT_EMAIL, SUPPORT_PHONES } from "@/lib/contacto";

export const metadata: Metadata = { title: "Termos de utilização" };

export default function Page() {
  return (
    <LegalPage title="Termos de utilização" draft sections={[
      ["1. Quem presta o serviço", `Dário Francisco Martes, NIF [NIF], [morada], Angola (“MARTES FINANCE”).\nEmail: ${SUPPORT_EMAIL}\nTelefone: ${SUPPORT_PHONES}`],
      ["2. O serviço", "Ferramenta de organização financeira pessoal e educação financeira. Não é um banco, não guarda nem movimenta dinheiro, não concede crédito e não presta consultoria de investimento, fiscal ou jurídica."],
      ["3. Versão beta", "O serviço está em testes, pode mudar, ter erros ou ser interrompido. Os cálculos dependem dos dados que introduz; confirme valores importantes."],
      ["4. A sua conta", "Deve ter pelo menos [18] anos, dar informações verdadeiras, proteger a palavra-passe e avisar-nos de qualquer acesso indevido."],
      ["5. Utilização aceitável", "Não pode aceder a dados de outras pessoas, contornar a segurança, sobrecarregar o serviço ou usá-lo para fins ilícitos."],
      ["6. Os seus dados", "Os registos que introduz são seus. O tratamento de dados pessoais está descrito na Política de privacidade."],
      ["7. Encerramento", "Pode eliminar a conta a qualquer momento, em Perfil. Podemos suspender contas que violem estes termos, com aviso sempre que possível."],
      ["8. Responsabilidade", "[Limites de responsabilidade a redigir por um jurista, sem afastar direitos que a lei angolana garante ao consumidor.]"],
      ["9. Alterações e lei aplicável", "Avisaremos de alterações relevantes. Aplica-se a lei angolana; foro: [comarca]."],
    ]} />
  );
}
