-- =============================================================================
-- DataQuest · Migration 0010 · Hints, explanations, skills and common errors
-- (Especificação Mestra §5.2, §6 and §7)
--
--  * exercises.skill_tags: what each exercise trains, from content/skills.ts.
--  * exercises.hint_count, expected_row_count, expected_null_columns: public
--    metadata the client uses to offer hints and to explain a wrong result
--    (more or fewer rows than expected, NULL where the answer has none).
--  * private.exercise_hints: 3 progressive hints per exercise, released one at
--    a time by get_exercise_hint (level 2 only after level 1, and so on).
--  * public.hint_uses: which hint levels a player opened. Free, never costs XP;
--    the mastery map uses it as one signal among several.
--  * private.exercise_common_errors: fingerprints of typical wrong answers with
--    a specific message, looked up by get_common_error after a wrong answer.
--  * get_exercise_explanation: the commented solution, after solving the
--    exercise or after 3 wrong attempts with the last hint already opened.
--
-- Idempotent. Destroys nothing.
-- =============================================================================

alter table public.exercises add column if not exists skill_tags text[] not null default '{}';
alter table public.exercises add column if not exists hint_count smallint not null default 0;
alter table public.exercises add column if not exists expected_row_count int;
alter table public.exercises add column if not exists expected_null_columns text[];
create index if not exists exercises_skill_tags on public.exercises using gin (skill_tags);

create table if not exists private.exercise_hints (
  exercise_id text not null references public.exercises on delete restrict,
  level smallint not null check (level between 1 and 3),
  body text not null,
  primary key (exercise_id, level)
);

create table if not exists private.exercise_common_errors (
  exercise_id text not null references public.exercises on delete restrict,
  fingerprint text not null,
  message text not null,
  primary key (exercise_id, fingerprint)
);

create table if not exists public.hint_uses (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  exercise_id text not null references public.exercises on delete restrict,
  level smallint not null check (level between 1 and 3),
  used_at timestamptz not null default now(),
  primary key (user_id, exercise_id, level)
);

alter table public.hint_uses enable row level security;
revoke all on public.hint_uses from anonymous, authenticated;
grant select on public.hint_uses to authenticated;
drop policy if exists "owner can read" on public.hint_uses;
create policy "owner can read" on public.hint_uses for select to authenticated using (user_id = (select app.uid()));

-- -----------------------------------------------------------------------------
-- Who may see help for an exercise: a mission exercise of a stage the player
-- has opened, or a drill step of a drill the player has unlocked.
-- -----------------------------------------------------------------------------
create or replace function private.exercise_open_for(p_user uuid, p_exercise text)
returns boolean language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.exercises e
    left join public.missions m on m.id = e.mission_id
    left join public.drills d on d.id = e.drill_id
    where e.id = p_exercise and e.archived_at is null
      and (
        exists (select 1 from public.user_stage_progress p where p.user_id = p_user and p.stage_id = m.stage_id)
        or exists (select 1 from public.user_stage_progress p
                   where p.user_id = p_user and p.stage_id = d.requires_stage_id and p.status = 'completed')
      )
  );
$$;

-- Opens one hint level and returns it. Levels open in order; reopening is free.
create or replace function public.get_exercise_hint(p_exercise text, p_level int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_body text;
begin
  if not private.exercise_open_for(v_uid, p_exercise) then
    raise exception 'Exercício indisponível' using errcode = 'P0001';
  end if;
  select body into v_body from private.exercise_hints where exercise_id = p_exercise and level = p_level;
  if v_body is null then raise exception 'Este exercício não tem essa dica' using errcode = 'P0001'; end if;
  if p_level > 1 and not exists (
    select 1 from public.hint_uses where user_id = v_uid and exercise_id = p_exercise and level = p_level - 1
  ) then
    raise exception 'Abra a dica % antes', p_level - 1 using errcode = 'P0001';
  end if;
  insert into public.hint_uses (user_id, exercise_id, level) values (v_uid, p_exercise, p_level)
  on conflict do nothing;
  return jsonb_build_object('level', p_level, 'body', v_body);
end $$;

-- The hints this player already opened, to show them again after a reload.
create or replace function public.get_opened_hints(p_exercise text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('level', h.level, 'body', h.body) order by h.level), '[]')
  from private.exercise_hints h
  join public.hint_uses u on u.exercise_id = h.exercise_id and u.level = h.level
  where h.exercise_id = p_exercise and u.user_id = private.require_user();
$$;

-- A known wrong answer: a message that names the mistake. Null when unknown.
create or replace function public.get_common_error(p_exercise text, p_fingerprint text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  if not private.exercise_open_for(v_uid, p_exercise) then return null; end if;
  return (select message from private.exercise_common_errors where exercise_id = p_exercise and fingerprint = p_fingerprint);
end $$;

-- The commented solution: after solving, or after 3 wrong attempts with the
-- last hint opened. Anything else gets a message saying what is missing.
create or replace function public.get_exercise_explanation(p_exercise text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_solved boolean;
  v_wrong int;
  v_last_hint boolean;
  v_hints int;
begin
  if not private.exercise_open_for(v_uid, p_exercise) then
    raise exception 'Exercício indisponível' using errcode = 'P0001';
  end if;
  v_solved := exists (select 1 from public.mission_attempts where user_id = v_uid and exercise_id = p_exercise and correct)
           or exists (select 1 from public.drill_attempts where user_id = v_uid and exercise_id = p_exercise and correct);
  v_wrong := (select count(*) from public.mission_attempts where user_id = v_uid and exercise_id = p_exercise and not correct)
           + (select count(*) from public.drill_attempts where user_id = v_uid and exercise_id = p_exercise and not correct);
  v_hints := (select hint_count from public.exercises where id = p_exercise);
  v_last_hint := v_hints = 0 or exists (
    select 1 from public.hint_uses where user_id = v_uid and exercise_id = p_exercise and level = v_hints);
  if not v_solved and (v_wrong < 3 or not v_last_hint) then
    return jsonb_build_object('available', false, 'wrong_attempts', v_wrong, 'last_hint_opened', v_last_hint);
  end if;
  return jsonb_build_object('available', true,
    'body', (select body from private.exercise_explanations where exercise_id = p_exercise));
end $$;

-- -----------------------------------------------------------------------------
-- Privileges
-- -----------------------------------------------------------------------------
revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function
  public.get_exercise_hint(text, int),
  public.get_opened_hints(text),
  public.get_common_error(text, text),
  public.get_exercise_explanation(text)
to authenticated;
