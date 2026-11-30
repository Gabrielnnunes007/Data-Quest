-- Data Quest · integração com o Nexus (leitura da ofensiva, nada mais).
-- O dono da conta gera um token pessoal; o Nexus usa esse token, do servidor, para ler
-- SOMENTE a ofensiva (atual, recorde, risco, último dia, minutos de hoje). Nenhum outro dado sai.
-- O token fica guardado só como hash (sha256) e pode ser revogado a qualquer momento.

create table if not exists private.nexus_tokens (
  user_id uuid primary key references neon_auth."user"(id) on delete cascade,
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
revoke all on private.nexus_tokens from public, anonymous, authenticated;

/** Gera (ou troca) o token da conta logada. Devolve o token uma única vez. */
create or replace function public.issue_nexus_token()
returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := app.uid(); t text;
begin
  if me is null then raise exception 'Entre na sua conta do Data Quest.' using errcode = 'P0001'; end if;
  t := 'dq_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into private.nexus_tokens (user_id, token_hash) values (me, encode(sha256(convert_to(t, 'UTF8')), 'hex'))
  on conflict (user_id) do update set token_hash = excluded.token_hash, created_at = now(), last_used_at = null;
  return t;
end $$;

create or replace function public.revoke_nexus_token()
returns void language sql security definer set search_path = '' as $$
  delete from private.nexus_tokens where user_id = app.uid()
$$;

/** Leitura da ofensiva por token (chamada pelo servidor do Nexus). */
create or replace function public.nexus_streak(p_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid; calc jsonb; best int; g public.daily_goals;
begin
  update private.nexus_tokens set last_used_at = now()
  where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
  returning user_id into uid;
  if uid is null then raise exception 'Token inválido ou revogado.' using errcode = 'P0001'; end if;
  calc := private.compute_streak(uid);
  select best_streak into best from public.streaks where user_id = uid;
  select * into g from public.daily_goals where user_id = uid and goal_date = (calc->>'today')::date;
  return jsonb_build_object(
    'current', (calc->>'current')::int,
    'best', greatest(coalesce(best, 0), (calc->>'current')::int),
    'at_risk', (calc->>'at_risk')::boolean,
    'last_active_date', calc->>'last_active_date',
    'today', calc->>'today',
    'today_minutes', coalesce(g.minutes_done, 0),
    'today_minimum_met', coalesce(g.minimum_met, false));
end $$;

revoke execute on function public.issue_nexus_token, public.revoke_nexus_token, public.nexus_streak from public;
grant execute on function public.issue_nexus_token, public.revoke_nexus_token to authenticated;
grant execute on function public.nexus_streak to anonymous, authenticated;
