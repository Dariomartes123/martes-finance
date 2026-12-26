-- Auditoria: a despesa de um pagamento e o próprio pagamento só mudam em conjunto.
create or replace function public.pay_debt(p_debt uuid, p_amount bigint, p_date date) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid()); v_creditor text; v_payment uuid;
begin
  -- security definer ignora a RLS: o dono é verificado aqui de forma explícita.
  select creditor into v_creditor from public.debts where id = p_debt and user_id = v_user;
  if v_creditor is null then raise exception 'divida_inexistente' using errcode = 'P0001'; end if;
  insert into public.debt_payments (user_id, debt_id, amount_cents, paid_on) values (v_user, p_debt, p_amount, p_date)
    returning id into v_payment;
  insert into public.movements (user_id, kind, category, description, amount_cents, occurred_on, debt_payment_id)
    values (v_user, 'despesa', 'Dívidas', left('Pagamento a ' || v_creditor, 160), p_amount, p_date, v_payment);
end;
$$;
revoke execute on function public.pay_debt(uuid, bigint, date) from public, anon;
grant execute on function public.pay_debt(uuid, bigint, date) to authenticated;
revoke insert, update on public.debt_payments from authenticated;
create policy "despesa de pagamento: sem criação directa" on public.movements as restrictive for insert to authenticated
  with check (debt_payment_id is null);
create policy "despesa de pagamento: sem alteração" on public.movements as restrictive for update to authenticated
  using (debt_payment_id is null) with check (debt_payment_id is null);
create policy "despesa de pagamento: sem eliminação directa" on public.movements as restrictive for delete to authenticated
  using (debt_payment_id is null);
create index if not exists movements_payment_idx on public.movements (debt_payment_id, user_id);
revoke execute on function public.check_debt_payment(), public.check_debt_initial() from public, anon, authenticated;
