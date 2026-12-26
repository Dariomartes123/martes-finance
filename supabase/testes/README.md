# Ambiente de testes
Projeto Supabase separado: `martes-finance-teste`. Nunca executar nada desta pasta em produção.

1. Aplicar todas as migrações de `supabase/migrations`.
2. Criar em Authentication > Users as contas `teste.a@example.com` e `teste.b@example.com`
   (Auto Confirm), com palavras-passe que não ficam no repositório.
3. Executar `dados-ficticios.sql` no SQL Editor.

As pré-visualizações da Vercel usam este projeto (ver `next.config.ts`).
`npm test` verifica o isolamento e a integridade num PostgreSQL local.
