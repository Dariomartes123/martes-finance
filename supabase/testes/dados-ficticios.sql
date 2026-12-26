-- APENAS NO PROJETO DE TESTES. Todos os valores são inventados.
do $$ begin
  if not exists (select 1 from auth.users where email = 'teste.a@example.com') then
    raise exception 'Contas de teste inexistentes: este não parece ser o projeto de testes.';
  end if;
end $$;
insert into public.movements (user_id, kind, category, description, amount_cents, occurred_on)
select u.id, v.k, v.c, v.d || ' (fictício)', v.a * 100, v.dt::date
from auth.users u, (values ('receita','Salário','Salário',450000,'2026-12-01'), ('despesa','Habitação','Renda',120000,'2026-12-03'),
  ('despesa','Alimentação','Compras',95000,'2026-12-06'), ('poupanca','Poupança','Depósito',50000,'2026-12-02')) v(k,c,d,a,dt)
where u.email in ('teste.a@example.com', 'teste.b@example.com');
