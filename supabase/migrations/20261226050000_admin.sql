-- Administradores e planos. Um administrador vê contas e planos, nunca registos financeiros.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'gratuito' check (plan in ('gratuito', 'pago')),
  paid_until date,
  updated_at timestamptz not null default now(),
  check (plan = 'gratuito' or paid_until is not null)
);

alter table public.admins enable row level security;
alter table public.subscriptions enable row level security;
revoke all on public.admins, public.subscriptions from anon, authenticated;
grant select on public.admins, public.subscriptions to authenticated;
create policy "ver o próprio papel" on public.admins for select to authenticated using ((select auth.uid()) = user_id);
create policy "ver o próprio plano" on public.subscriptions for select to authenticated using ((select auth.uid()) = user_id);
-- Sem políticas de escrita: administradores só são criados na base de dados; planos só pela função abaixo.

create function public.admin_list_users()
returns table (id uuid, email text, full_name text, created_at timestamptz, confirmed boolean, plan text, paid_until date)
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then
    raise exception 'sem_permissao' using errcode = 'P0001';
  end if;
  return query
    select u.id, u.email::text, coalesce(p.full_name, ''), u.created_at, u.email_confirmed_at is not null,
           coalesce(s.plan, 'gratuito'), s.paid_until
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.subscriptions s on s.user_id = u.id
    order by u.created_at desc
    limit 500;
end;
$$;

create function public.admin_set_plan(p_user uuid, p_plan text, p_until date) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = (select auth.uid())) then
    raise exception 'sem_permissao' using errcode = 'P0001';
  end if;
  insert into public.subscriptions (user_id, plan, paid_until)
    values (p_user, p_plan, case when p_plan = 'pago' then p_until end)
    on conflict (user_id) do update set plan = excluded.plan, paid_until = excluded.paid_until, updated_at = now();
end;
$$;

revoke execute on function public.admin_list_users(), public.admin_set_plan(uuid, text, date) from public, anon;
grant execute on function public.admin_list_users(), public.admin_set_plan(uuid, text, date) to authenticated;
