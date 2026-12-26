-- Etapa 4 da auditoria: o utilizador pode eliminar a própria conta e todos os dados (em cascata).
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'sem_sessao' using errcode = 'P0001'; end if;
  -- Exige que a palavra-passe tenha sido introduzida nos últimos 5 minutos.
  if not exists (
    select 1 from jsonb_array_elements(coalesce((select auth.jwt()) -> 'amr', '[]'::jsonb)) as a
    where a ->> 'method' = 'password' and (a ->> 'timestamp')::bigint > extract(epoch from now()) - 300
  ) then
    raise exception 'confirmacao_necessaria' using errcode = 'P0001';
  end if;
  delete from auth.users where id = v_user;
end;
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
