-- Etapa 3: pagamentos de dívida ligados a despesas, limites e totais.

alter table public.debt_payments add constraint debt_payments_id_user unique (id, user_id);

alter table public.movements
  add column debt_payment_id uuid unique,
  add constraint movements_payment_fk foreign key (debt_payment_id, user_id)
    references public.debt_payments (id, user_id) on delete cascade,
  add constraint movements_payment_kind check (debt_payment_id is null or (kind = 'despesa' and category = 'Dívidas'));

-- Não se pode pagar mais do que o valor da dívida.
create function public.check_debt_payment() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare initial bigint; paid numeric;
begin
  select initial_cents into initial from public.debts where id = new.debt_id and user_id = new.user_id for update;
  if initial is null then return new; end if; -- a chave estrangeira trata deste caso
  select coalesce(sum(amount_cents), 0) into paid from public.debt_payments where debt_id = new.debt_id and id <> new.id;
  if paid + new.amount_cents > initial then
    raise exception 'pagamento_excede_divida' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger debt_payment_limit before insert or update on public.debt_payments
  for each row execute function public.check_debt_payment();

create function public.check_debt_initial() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.initial_cents < (select coalesce(sum(amount_cents), 0) from public.debt_payments where debt_id = new.id) then
    raise exception 'valor_inferior_ao_pago' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger debt_initial_limit before update of initial_cents on public.debts
  for each row execute function public.check_debt_initial();

-- Regista o pagamento e a despesa correspondente numa só transação.
create function public.pay_debt(p_debt uuid, p_amount bigint, p_date date) returns void
language plpgsql security invoker set search_path = '' as $$
declare v_creditor text; v_payment uuid;
begin
  select creditor into v_creditor from public.debts where id = p_debt;
  if v_creditor is null then raise exception 'divida_inexistente' using errcode = 'P0001'; end if;
  insert into public.debt_payments (debt_id, amount_cents, paid_on) values (p_debt, p_amount, p_date)
    returning id into v_payment;
  insert into public.movements (kind, category, description, amount_cents, occurred_on, debt_payment_id)
    values ('despesa', 'Dívidas', left('Pagamento a ' || v_creditor, 160), p_amount, p_date, v_payment);
end;
$$;

-- Totais calculados na base de dados (a API limita o número de linhas por pedido).
create function public.monthly_totals() returns table (month text, kind text, total bigint)
language sql stable security invoker set search_path = '' as $$
  select to_char(occurred_on, 'YYYY-MM'), m.kind, sum(amount_cents)::bigint
  from public.movements m where user_id = (select auth.uid())
  group by 1, 2
$$;

revoke execute on function public.pay_debt(uuid, bigint, date), public.monthly_totals() from public, anon;
grant execute on function public.pay_debt(uuid, bigint, date), public.monthly_totals() to authenticated;
