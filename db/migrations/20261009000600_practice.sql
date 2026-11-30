-- =============================================================================
-- DATA QUEST - Treino prático
--   * Code Review de SQL e Caso do Stakeholder: "drills", treinos em etapas
--     (escolha, resposta ou código) fora da campanha, liberados por fase.
--   * Desafio Diário: o mesmo exercício para todo mundo no dia, com sequência.
-- Safe to re-run.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Drills: content
-- -----------------------------------------------------------------------------
create table if not exists public.drills (
  id text primary key,
  mode text not null check (mode in ('review', 'stakeholder')),
  position int not null,
  title text not null,
  briefing text not null default '',
  context jsonb,
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  requires_stage_id text references public.campaign_stages on delete set null,
  skill_tag text not null,
  xp_reward int not null default 0,
  coin_reward int not null default 0
);

alter table public.drills enable row level security;
grant select on public.drills to authenticated;
drop policy if exists "content is readable" on public.drills;
create policy "content is readable" on public.drills for select to authenticated using (true);

-- Drill steps are ordinary exercises that belong to a drill instead of a mission.
alter table public.exercises alter column mission_id drop not null;
alter table public.exercises add column if not exists drill_id text references public.drills on delete cascade;
alter table public.exercises drop constraint if exists exercises_parent_check;
alter table public.exercises add constraint exercises_parent_check check ((mission_id is null) <> (drill_id is null));
create unique index if not exists exercises_drill_position_idx on public.exercises (drill_id, position) where drill_id is not null;

-- -----------------------------------------------------------------------------
-- Drills: player state
-- -----------------------------------------------------------------------------
create table if not exists public.drill_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  drill_id text not null references public.drills on delete cascade,
  exercise_id text not null references public.exercises on delete cascade,
  answer text not null,
  correct boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists drill_attempts_user_idx on public.drill_attempts (user_id, drill_id);

create table if not exists public.user_drills (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  drill_id text not null references public.drills on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, drill_id)
);

do $$
declare t text;
begin
  foreach t in array array['drill_attempts', 'user_drills'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('drop policy if exists "owner can read" on public.%I', t);
    execute format('create policy "owner can read" on public.%I for select to authenticated using (user_id = (select app.uid()))', t);
  end loop;
end $$;

create or replace function public.submit_drill_step(p_exercise text, p_fingerprint text, p_answer text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_ex public.exercises;
  v_drill public.drills;
  v_correct boolean;
  v_already boolean;
  v_completed boolean := false;
  v_events jsonb := '[]';
  v_gain jsonb := '[]';
begin
  select * into v_ex from public.exercises where id = p_exercise and drill_id is not null;
  if not found then raise exception 'Etapa não encontrada'; end if;
  select * into v_drill from public.drills where id = v_ex.drill_id;

  if v_drill.requires_stage_id is not null and not exists (
    select 1 from public.user_stage_progress
    where user_id = v_uid and stage_id = v_drill.requires_stage_id and status = 'completed') then
    raise exception 'Conclua a fase % para liberar este treino',
      (select name from public.campaign_stages where id = v_drill.requires_stage_id);
  end if;
  if exists (
    select 1 from public.exercises e
    where e.drill_id = v_drill.id and e.position < v_ex.position
      and not exists (select 1 from public.drill_attempts a
                      where a.user_id = v_uid and a.exercise_id = e.id and a.correct)) then
    raise exception 'Resolva a etapa anterior primeiro';
  end if;

  v_correct := exists (select 1 from private.exercise_keys where exercise_id = p_exercise and fingerprint = p_fingerprint);
  v_already := exists (select 1 from public.drill_attempts where user_id = v_uid and exercise_id = p_exercise and correct);

  insert into public.drill_attempts (user_id, drill_id, exercise_id, answer, correct)
  values (v_uid, v_drill.id, p_exercise, left(coalesce(p_answer, ''), 20000), v_correct);

  if v_correct and not v_already then
    v_events := private.register_activity(v_uid, 0, 1);
    if not exists (
      select 1 from public.exercises e
      where e.drill_id = v_drill.id
        and not exists (select 1 from public.drill_attempts a where a.user_id = v_uid and a.exercise_id = e.id and a.correct))
    then
      insert into public.user_drills (user_id, drill_id) values (v_uid, v_drill.id) on conflict do nothing;
      if found then
        v_completed := true;
        v_gain := private.grant(v_uid, v_drill.xp_reward, v_drill.coin_reward,
          case v_drill.mode when 'review' then 'Code Review: ' else 'Caso do Stakeholder: ' end || v_drill.title,
          'drill', v_drill.id);
        perform private.log_activity(v_uid, 'drill',
          case v_drill.mode when 'review' then 'Code Review: ' else 'Caso do Stakeholder: ' end || v_drill.title,
          p_exercises => 1, p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain));
      end if;
    end if;
  end if;

  return jsonb_build_object(
    'correct', v_correct, 'review', v_already, 'drill_completed', v_completed,
    'explanation', case when v_correct then (select body from private.exercise_explanations where exercise_id = p_exercise) end,
    'events', v_gain || v_events || private.check_achievements(v_uid));
end $$;

-- -----------------------------------------------------------------------------
-- Desafio Diário
-- -----------------------------------------------------------------------------
create table if not exists public.daily_challenge_results (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  day date not null,
  exercise_id text not null references public.exercises on delete cascade,
  attempts int not null default 0,
  solved_at timestamptz,
  xp int not null default 0,
  primary key (user_id, day)
);

alter table public.daily_challenge_results enable row level security;
grant select on public.daily_challenge_results to authenticated;
drop policy if exists "owner can read" on public.daily_challenge_results;
create policy "owner can read" on public.daily_challenge_results for select to authenticated using (user_id = (select app.uid()));

/** The day's exercise: a deterministic shuffle, so every player gets the same one. */
create or replace function private.daily_exercise(p_day date)
returns text language sql stable set search_path = '' as $$
  select e.id
  from public.exercises e
  join public.missions m on m.id = e.mission_id
  join public.campaign_stages s on s.id = m.stage_id
  join public.campaigns c on c.id = s.campaign_id
  where s.is_published and c.is_published
    and e.kind in ('sql', 'python', 'choice', 'answer')
    and e.difficulty in ('medium', 'hard')
  order by md5(p_day::text || ':' || e.id)
  limit 1;
$$;

/** Consecutive solved days ending today (or yesterday, while today is still open). Gaps and islands. */
create or replace function private.daily_streak(p_user uuid)
returns int language sql stable set search_path = '' as $$
  with solved as (
    select day, day - (row_number() over (order by day))::int as island
    from public.daily_challenge_results
    where user_id = p_user and solved_at is not null
  ), last_day as (
    select max(day) as day from solved
  )
  select coalesce((
    select count(*)::int from solved
    where island = (select s.island from solved s join last_day l on s.day = l.day)
      and (select day from last_day) >= private.today(p_user) - 1), 0);
$$;

create or replace function public.get_daily_challenge()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_today date := private.today(v_uid);
  v_row public.daily_challenge_results;
begin
  select * into v_row from public.daily_challenge_results where user_id = v_uid and day = v_today;
  return jsonb_build_object(
    'day', v_today,
    'exercise_id', coalesce(v_row.exercise_id, private.daily_exercise(v_today)),
    'attempts', coalesce(v_row.attempts, 0),
    'solved', v_row.solved_at is not null,
    'xp', coalesce(v_row.xp, 0),
    'streak', private.daily_streak(v_uid),
    'total_solved', (select count(*) from public.daily_challenge_results where user_id = v_uid and solved_at is not null),
    'solvers_today', (select count(*) from public.daily_challenge_results where day = v_today and solved_at is not null),
    'xp_base', private.cfg('xp_daily_challenge'),
    'coins', private.cfg('coins_daily_challenge'));
end $$;

create or replace function public.submit_daily_challenge(p_fingerprint text, p_answer text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_today date := private.today(v_uid);
  v_row public.daily_challenge_results;
  v_exercise text;
  v_correct boolean;
  v_streak int;
  v_xp int;
  v_gain jsonb := '[]';
  v_events jsonb := '[]';
begin
  insert into public.daily_challenge_results (user_id, day, exercise_id)
  values (v_uid, v_today, private.daily_exercise(v_today))
  on conflict (user_id, day) do nothing;
  select * into v_row from public.daily_challenge_results where user_id = v_uid and day = v_today for update;
  v_exercise := v_row.exercise_id;

  v_correct := exists (select 1 from private.exercise_keys where exercise_id = v_exercise and fingerprint = p_fingerprint);
  update public.daily_challenge_results set attempts = attempts + 1 where user_id = v_uid and day = v_today;

  if v_correct and v_row.solved_at is null then
    update public.daily_challenge_results set solved_at = now() where user_id = v_uid and day = v_today;
    v_streak := private.daily_streak(v_uid);
    -- A longer streak pays a little more, up to a cap.
    v_xp := private.cfg('xp_daily_challenge') + least(v_streak - 1, 10) * private.cfg('xp_daily_streak_step');
    v_gain := private.grant(v_uid, v_xp, private.cfg('coins_daily_challenge'), 'Desafio Diário', 'daily', v_today::text);
    update public.daily_challenge_results set xp = private.sum_xp(v_gain) where user_id = v_uid and day = v_today;
    v_events := v_gain || private.register_activity(v_uid, 0, 1);
    perform private.log_activity(v_uid, 'daily', 'Desafio Diário (' || v_streak || ' em sequência)',
      p_exercises => 1, p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain),
      p_note => (v_row.attempts + 1) || ' tentativa(s)');
  end if;

  return jsonb_build_object(
    'correct', v_correct,
    'review', v_correct and v_row.solved_at is not null,
    'streak', private.daily_streak(v_uid),
    'explanation', case when v_correct then (select body from private.exercise_explanations where exercise_id = v_exercise) end,
    'events', v_events || private.check_achievements(v_uid));
end $$;

-- -----------------------------------------------------------------------------
-- Achievements: daily streak, daily total and completed drills
-- -----------------------------------------------------------------------------
create or replace function private.achievement_met(p_user uuid, p_condition jsonb)
returns boolean language plpgsql stable set search_path = '' as $$
declare
  v_type text := p_condition->>'type';
  v_gte int := coalesce((p_condition->>'gte')::int, 1);
begin
  return case v_type
    when 'mission_completed' then exists (
      select 1 from public.user_missions where user_id = p_user and mission_id = p_condition->>'mission_id')
    when 'bosses_defeated' then (
      select count(*) from public.user_bosses where user_id = p_user and defeated_at is not null) >= v_gte
    when 'boss_defeated' then exists (
      select 1 from public.user_bosses
      where user_id = p_user and boss_id = p_condition->>'boss_id' and defeated_at is not null)
    when 'exercises_solved' then (
      select count(distinct exercise_id) from public.mission_attempts where user_id = p_user and correct) >= v_gte
    when 'exercises_total' then (
      (select count(distinct exercise_id) from public.mission_attempts where user_id = p_user and correct)
      + (select coalesce(sum(exercises), 0) from public.study_sessions where user_id = p_user)) >= v_gte
    when 'perfect_exam' then exists (
      select 1 from public.exam_attempts where user_id = p_user and score = total and total > 0)
    when 'streak' then coalesce((
      select best_streak from public.streaks where user_id = p_user), 0) >= v_gte
    when 'study_minutes' then (
      select coalesce(sum(minutes), 0) from public.study_sessions where user_id = p_user) >= v_gte
    when 'subject_minutes' then (
      select coalesce(sum(minutes), 0) from public.study_sessions
      where user_id = p_user and subject_id = p_condition->>'subject_id') >= v_gte
    when 'level' then coalesce((select level from public.profiles where id = p_user), 1) >= v_gte
    when 'campaign_completed' then not exists (
      select 1 from public.campaign_stages s
      where s.campaign_id = p_condition->>'campaign_id' and s.is_published
        and not exists (
          select 1 from public.user_stage_progress p
          where p.user_id = p_user and p.stage_id = s.id and p.status = 'completed'))
    when 'bosses_all' then not exists (
      select 1 from jsonb_array_elements_text(p_condition->'boss_ids') b(id)
      where not exists (select 1 from public.user_bosses ub
                        where ub.user_id = p_user and ub.boss_id = b.id and ub.defeated_at is not null))
    when 'projects_completed' then (
      select count(*) from public.projects where user_id = p_user and status = 'completed') >= v_gte
    when 'projects_published' then (
      select count(*) from public.projects where user_id = p_user and published_rewarded_at is not null) >= v_gte
    when 'reviews_correct' then (
      select coalesce(sum(reviews - lapses), 0) from public.user_reviews where user_id = p_user) >= v_gte
    when 'mock_tests_passed' then (
      select count(*) from public.mock_tests
      where user_id = p_user and finished_at is not null
        and 100 * score / total >= private.cfg('mock_pass_pct')) >= v_gte
    when 'daily_streak' then private.daily_streak(p_user) >= v_gte
    when 'daily_solved' then (
      select count(*) from public.daily_challenge_results where user_id = p_user and solved_at is not null) >= v_gte
    when 'drills_completed' then (
      select count(*) from public.user_drills ud join public.drills d on d.id = ud.drill_id
      where ud.user_id = p_user and (p_condition->>'mode' is null or d.mode = p_condition->>'mode')) >= v_gte
    else false
  end;
end $$;

revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function
  public.submit_drill_step(text, text, text),
  public.get_daily_challenge(),
  public.submit_daily_challenge(text, text)
to authenticated;
