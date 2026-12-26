-- Etapa 4: total acumulado por meta, calculado na base de dados.
create function public.goal_totals() returns table (goal_id uuid, total bigint)
language sql stable security invoker set search_path = '' as $$
  select m.goal_id, sum(amount_cents)::bigint
  from public.movements m
  where user_id = (select auth.uid()) and m.goal_id is not null
  group by 1
$$;
revoke execute on function public.goal_totals() from public, anon;
grant execute on function public.goal_totals() to authenticated;
