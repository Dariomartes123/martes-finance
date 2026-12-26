-- MARTES FINANCE: tabelas e segurança. Valores monetários em cêntimos (bigint).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 80),
  created_at timestamptz not null default now()
);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  target_cents bigint not null check (target_cents between 1 and 1000000000000000),
  deadline date not null,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

-- Receitas, despesas e depósitos de poupança.
create table public.movements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('receita', 'despesa', 'poupanca')),
  category text not null,
  description text not null default '' check (char_length(description) <= 160),
  amount_cents bigint not null check (amount_cents between 1 and 1000000000000000),
  occurred_on date not null,
  goal_id uuid,
  created_at timestamptz not null default now(),
  check (
    (kind = 'receita' and category in ('Salário', 'Rendimentos extras', 'Outras entradas')) or
    (kind = 'despesa' and category in ('Alimentação', 'Habitação', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Dívidas', 'Outros')) or
    (kind = 'poupanca' and category = 'Poupança')
  ),
  check (goal_id is null or kind = 'poupanca'),
  -- A meta tem de pertencer ao mesmo utilizador.
  foreign key (goal_id, user_id) references public.goals (id, user_id) on delete set null (goal_id)
);

create table public.budgets (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  category text not null check (category in ('Alimentação', 'Habitação', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Dívidas', 'Outros')),
  planned_cents bigint not null check (planned_cents between 0 and 1000000000000000),
  primary key (user_id, month, category)
);

create table public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  creditor text not null check (char_length(creditor) between 1 and 80),
  initial_cents bigint not null check (initial_cents between 1 and 1000000000000000),
  due_date date not null,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

-- O valor pago é a soma dos pagamentos.
create table public.debt_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  debt_id uuid not null,
  amount_cents bigint not null check (amount_cents between 1 and 1000000000000000),
  paid_on date not null,
  foreign key (debt_id, user_id) references public.debts (id, user_id) on delete cascade
);

create index on public.goals (user_id);
create index on public.movements (user_id, occurred_on desc);
create index on public.debts (user_id);
create index on public.debt_payments (debt_id, user_id);

-- Segurança: cada utilizador só vê e altera as suas linhas.
alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.movements enable row level security;
alter table public.budgets enable row level security;
alter table public.debts enable row level security;
alter table public.debt_payments enable row level security;

revoke all on public.profiles, public.goals, public.movements, public.budgets, public.debts, public.debt_payments from anon, authenticated;
grant select, update (full_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.goals, public.movements, public.budgets, public.debts, public.debt_payments to authenticated;

create policy "ver o próprio perfil" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "alterar o próprio perfil" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "apenas o dono" on public.goals for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apenas o dono" on public.movements for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apenas o dono" on public.budgets for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apenas o dono" on public.debts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apenas o dono" on public.debt_payments for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Cria o perfil quando alguém se regista.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80));
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
