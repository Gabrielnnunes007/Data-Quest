-- Data Quest · migração Supabase → Neon (30/11/2026).
-- O progresso dos jogadores veio do Supabase para legacy.dump (um JSON por tabela).
-- As senhas não migram (hash diferente no Better Auth): o jogador cria a conta de novo
-- com o MESMO e-mail e o progresso antigo é religado ao novo id.
--
-- Segurança: o e-mail só prova a identidade se estiver verificado. Por isso:
--   * automático (no bootstrap_player) só quando neon_auth."user"."emailVerified" = true
--     (ex.: login com Google);
--   * manual, pelo dono do banco no SQL Editor do Neon:
--       select private.claim_legacy_by_email('email@exemplo.com');

create schema if not exists legacy;
create table if not exists legacy.dump (tbl text primary key, data jsonb not null, at timestamptz default now());
create table if not exists legacy.claims (
  old_id uuid primary key,
  new_id uuid not null unique,
  claimed_at timestamptz not null default now()
);
revoke all on schema legacy from public, anonymous, authenticated;

create or replace function private.claim_legacy(p_new uuid)
returns int language plpgsql security definer set search_path = '' as $$
declare
  v_email text; v_old uuid; v_rows jsonb; v_cols text; v_ucol text; v_total int := 0; n int;
  t text;
  -- pais antes dos filhos (FKs entre tabelas de progresso)
  v_order text[] := array[
    'public.profiles', 'public.rewards', 'public.projects', 'public.mock_tests',
    'public.reward_redemptions', 'public.project_tasks',
    'public.activity_log', 'public.boss_attempts', 'public.career_tasks', 'public.coin_transactions',
    'public.daily_challenge_results', 'public.daily_goals', 'public.drill_attempts', 'public.dungeon_runs',
    'public.exam_attempts', 'public.exam_draws', 'public.hint_uses', 'public.memory_battles',
    'public.mission_attempts', 'public.recovery_quests', 'public.streak_protections', 'public.streaks',
    'public.study_minutes', 'public.study_plans', 'public.study_sessions', 'public.user_achievements',
    'public.user_bosses', 'public.user_drills', 'public.user_equipment', 'public.user_hints',
    'public.user_inventory', 'public.user_loot', 'public.user_missions', 'public.user_reviews',
    'public.user_stage_progress', 'public.xp_transactions', 'private.nexus_tokens'];
begin
  select lower(email) into v_email from neon_auth."user" where id = p_new;
  if v_email is null then return 0; end if;
  if exists (select 1 from legacy.claims where new_id = p_new) then return 0; end if;

  select (u->>'id')::uuid into v_old
  from legacy.dump d, jsonb_array_elements(d.data) u
  where d.tbl = 'auth.users' and lower(u->>'email') = v_email;
  if v_old is null or exists (select 1 from legacy.claims where old_id = v_old) then return 0; end if;

  -- Conta nova vazia: apaga o que o bootstrap já tenha criado, para não colidir.
  delete from public.user_stage_progress where user_id = p_new;
  delete from public.streaks where user_id = p_new;
  delete from public.rewards where user_id = p_new;
  delete from public.profiles where id = p_new;

  foreach t in array v_order loop
    v_ucol := case t when 'public.profiles' then 'id' else 'user_id' end;
    select jsonb_agg(replace(e::text, v_old::text, p_new::text)::jsonb) into v_rows
    from legacy.dump d, jsonb_array_elements(d.data) e
    where d.tbl = t and e->>v_ucol = v_old::text;
    continue when v_rows is null;

    -- triggers (ex.: ao criar o profile) podem já ter gerado linhas padrão: o legado prevalece
    if t <> 'public.profiles' then
      execute format('delete from %s where %I = $1', t, v_ucol) using p_new;
    end if;

    -- colunas reais da tabela, sem identity ALWAYS (ids novos) e sem colunas geradas
    select string_agg(format('%I', a.attname), ', ' order by a.attnum) into v_cols
    from pg_attribute a
    where a.attrelid = t::regclass and a.attnum > 0 and not a.attisdropped
      and a.attidentity <> 'a' and a.attgenerated = '';

    execute format('insert into %s (%s) select %s from jsonb_populate_recordset(null::%s, $1)', t, v_cols, v_cols, t)
      using v_rows;
    get diagnostics n = row_count;
    v_total := v_total + n;
  end loop;

  insert into legacy.claims (old_id, new_id) values (v_old, p_new);
  return v_total;
end $$;

create or replace function private.claim_legacy_by_email(p_email text)
returns int language sql security definer set search_path = '' as $$
  select private.claim_legacy(id) from neon_auth."user" where lower(email) = lower(p_email)
$$;

create or replace function public.bootstrap_player()
returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  if exists (select 1 from neon_auth."user" where id = v_uid and "emailVerified") then
    perform private.claim_legacy(v_uid);
  end if;
  perform private.bootstrap(v_uid, (select coalesce(nullif(name, ''), split_part(email, '@', 1)) from neon_auth."user" where id = v_uid));
end $$;

revoke all on function private.claim_legacy(uuid), private.claim_legacy_by_email(text) from public, anonymous, authenticated;
revoke execute on function public.bootstrap_player() from public, anonymous;
grant execute on function public.bootstrap_player() to authenticated;
