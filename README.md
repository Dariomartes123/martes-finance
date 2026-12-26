# MARTES FINANCE — V1

## Etapa 1 (concluída): executar
Requer Node.js 22.12 ou superior (LTS 22 ou 24), num computador.

    npm ci
    npm run dev        # http://localhost:3000

Demonstração: http://localhost:3000/demonstracao (dados fictícios).

Verificar:

    npm test && npm run typecheck && npm run lint && npm run build

## Etapa 2: contas e base de dados
1. Criar um projeto em supabase.com.
2. SQL Editor: colar e executar `supabase/migrations/20261226000000_inicial.sql`.
3. Copiar `.env.example` para `.env.local` e preencher o URL e a chave **publishable**.
4. Authentication > URL Configuration: Site URL = endereço do site; adicionar em Redirect URLs
   `http://localhost:3000/**` (e o endereço publicado seguido de `/**`).
5. `npm ci && npm run dev`.

### Limites do email do Supabase (importante)
O serviço de email incluído só envia para os emails da equipa do projeto e tem um limite de 2 mensagens
por hora. Para testar, use o seu email da conta Supabase. Antes de abrir ao público, configure SMTP próprio.
Ligações de confirmação e recuperação devem ser abertas no mesmo navegador que fez o pedido.

### Verificação no Supabase real (obrigatória antes da Etapa 3)
- [ ] Registar, confirmar o email, entrar e sair.
- [ ] Recuperar a palavra-passe.
- [ ] Criar duas contas e confirmar que cada uma só vê o seu nome no painel.
- [ ] Database > Advisors sem alertas de segurança.

### Publicar na Vercel
Enviar o projeto para o GitHub, importar em vercel.com e definir as três variáveis de `.env.example`
(SITE_URL = endereço publicado). Publicar novamente depois de alterar variáveis.

## Testes
`npm test` inclui o isolamento RLS num PostgreSQL local (PGlite) que imita o `auth` do Supabase.
Não substitui a verificação no projeto real.

## Etapa 3 (receitas, despesas, orçamento, dívidas)
Executar também `supabase/migrations/20261226010000_etapa3.sql`.
Um pagamento de dívida cria a despesa correspondente; apagar o pagamento apaga a despesa.

## Etapa 4 (poupanças, metas, relatórios)
Executar também `supabase/migrations/20261226020000_etapa4.sql`.
O acumulado de cada meta é a soma dos depósitos associados. Apagar a meta mantém os depósitos.

## Etapas seguintes (ainda não implementadas)
| Etapa | Conteúdo |
|---|---|
| 5 | Claude API, assistente, publicação |

## Decisões técnicas
- Dinheiro em cêntimos (`bigint`). Saldo = receitas − despesas − poupança.
- A sessão é verificada no proxy e novamente nas páginas privadas; RLS é a última barreira.

## Antes de abrir ao público
Política de privacidade, termos, proteção contra abuso no registo (CAPTCHA) e conformidade com a lei
angolana de proteção de dados (Lei n.º 22/11), a confirmar com um jurista.

## Ambiente de testes e beta

- As pré-visualizações da Vercel (qualquer ramo que não seja `main`) usam um projeto Supabase de testes separado. Ver `supabase/testes/README.md`.
- A migração `20261226030000_seguranca.sql` protege a integridade dos pagamentos de dívidas. Aplicar em produção antes (ou junto) da fusão do ramo.
- Novas páginas: `/contacto`, `/termos`, `/privacidade` (rascunhos para revisão jurídica).
- Para o contacto de suporte, definir `NEXT_PUBLIC_SUPPORT_EMAIL` na Vercel.

## Identidade visual

Ficheiros do logótipo em `public/marca/` (horizontal, compacto, símbolo e monocromáticos). Cores: azul-marinho `#0b1f4d`, verde `#1aa56c`, branco. Tipografia: Manrope. Ícones da aplicação em `public/icons/` e manifesto em `src/app/manifest.ts`.

## Aplicação instalável (PWA)

- Manifesto: `src/app/manifest.ts` (servido em `/manifest.webmanifest`).
- Service worker: `public/sw.js`. Guarda apenas ficheiros estáticos; páginas e dados financeiros nunca vão para a cache.
- Sem ligação: `public/offline.html`. Ecrãs de abertura do iPhone: `public/splash/`.
- Ao alterar `sw.js` ou `offline.html`, mudar o nome `CACHE` em `sw.js`.

## Administração e planos

- `/painel/admin`: só para contas na tabela `admins` (atribuída diretamente na base de dados). Mostra contas e planos, nunca registos financeiros.
- Planos em `subscriptions` (gratuito ou pago, com data de validade). O pagamento é ativado manualmente; nenhuma funcionalidade está limitada por plano.
