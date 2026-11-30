-- =============================================================================
-- DATA QUEST - ofensiva, calendário e tempo de estudo (Etapa 2)
--
-- * A valid day is decided by one function over daily_goals, in the player's
--   time zone: 15 minutes (logged + measured), 1 exercise solved, 1 Modo Prova
--   handed in, or wrong attempts with 5+ measured minutes.
-- * The streak is recomputed from daily_goals and streak_protections (grace
--   days and shields, one row per protected day) instead of a loose counter.
-- * Study time measured in the app: one row per player-minute (study_minutes),
--   so two tabs or a reload never count the same minute twice.
-- * External study can be logged up to 7 days back and edited for 24 hours.
-- Safe to re-run.
-- =============================================================================

insert into public.game_config (key, value, description) values
  ('daily_minimum_attempt_minutes', 5, 'Minutos medidos que, com uma tentativa errada, também cumprem o mínimo diário'),
  ('study_backdate_days', 7, 'Dias para trás em que um estudo externo pode ser registrado'),
  ('study_edit_hours', 24, 'Horas em que um estudo registrado pode ser editado')
on conflict (key) do nothing;

alter table public.daily_goals add column if not exists attempts_done int not null default 0;
alter table public.daily_goals add column if not exists exams_done int not null default 0;
alter table public.daily_goals add column if not exists internal_minutes int not null default 0;

alter table public.study_sessions add column if not exists rewarded_minutes int;
update public.study_sessions set rewarded_minutes = minutes where rewarded_minutes is null;
alter table public.study_sessions add column if not exists updated_at timestamptz;
alter table public.study_sessions add column if not exists deleted_at timestamptz;

create table if not exists public.streak_protections (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  protected_date date not null,
  kind text not null check (kind in ('grace', 'shield')),
  created_at timestamptz not null default now(),
  primary key (user_id, protected_date)
);

create table if not exists public.study_minutes (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  minute timestamptz not null,
  day date not null,
  subject_id text references public.subjects on delete restrict,
  activity text not null default 'study',
  primary key (user_id, minute)
);
create index if not exists study_minutes_day on public.study_minutes (user_id, day);

do $$
declare t text;
begin
  foreach t in array array['streak_protections', 'study_minutes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anonymous, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('drop policy if exists "owner can read" on public.%I', t);
    execute format('create policy "owner can read" on public.%I for select to authenticated using (user_id = (select app.uid()))', t);
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- The study day of an instant: the calendar date in the player's time zone.
-- Every daily rule (minimum, streak, caps, measured minutes) uses it.
-- -----------------------------------------------------------------------------
create or replace function private.local_day(p_user uuid, p_at timestamptz)
returns date language sql stable set search_path = '' as $$
  select (p_at at time zone coalesce((select timezone from public.profiles where id = p_user), 'UTC'))::date;
$$;

-- -----------------------------------------------------------------------------
-- The one rule for a valid day.
-- -----------------------------------------------------------------------------
create or replace function private.day_is_valid(g public.daily_goals)
returns boolean language sql stable set search_path = '' as $$
  select g.minutes_done + g.internal_minutes >= private.cfg('daily_minimum_minutes')
      or g.exercises_done >= greatest(private.cfg('daily_minimum_exercises'), 1)
      or g.exams_done >= 1
      or (g.attempts_done >= 1 and g.internal_minutes >= private.cfg('daily_minimum_attempt_minutes'));
$$;

/** Is a grace day free for a gap starting at p_day? At most one grace per streak_grace_every_days. */
create or replace function private.grace_available(p_user uuid, p_day date)
returns boolean language sql stable set search_path = '' as $$
  select not exists (
      select 1 from public.streak_protections
      where user_id = p_user and kind = 'grace'
        and abs(protected_date - p_day) < private.cfg('streak_grace_every_days'))
    and not exists (
      select 1 from public.streaks
      where user_id = p_user and last_grace_date is not null
        and abs(last_grace_date - p_day) < private.cfg('streak_grace_every_days'));
$$;

/**
 * Protects the unstudied days strictly between p_from and p_to, if the grace
 * day plus the shields in the inventory cover all of them (all or nothing).
 * Returns the protection used, or null when the gap cannot be bridged.
 */
create or replace function private.bridge_gap(p_user uuid, p_from date, p_to date)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_missing date[];
  v_shields int;
  v_grace boolean;
  v_use_shields int;
begin
  select coalesce(array_agg(d::date order by d), '{}') into v_missing
  from generate_series(p_from + 1, p_to - 1, interval '1 day') d
  where not exists (select 1 from public.daily_goals g where g.user_id = p_user and g.goal_date = d::date and g.minimum_met)
    and not exists (select 1 from public.streak_protections p where p.user_id = p_user and p.protected_date = d::date);
  if cardinality(v_missing) = 0 then return jsonb_build_object('grace', false, 'shields', 0); end if;

  select coalesce(sum(quantity), 0) into v_shields
  from public.user_inventory where user_id = p_user and item_id = 'streak-shield';
  v_grace := private.grace_available(p_user, v_missing[1]);
  if cardinality(v_missing) > v_shields + (case when v_grace then 1 else 0 end) then return null; end if;

  v_use_shields := cardinality(v_missing) - (case when v_grace then 1 else 0 end);
  insert into public.streak_protections (user_id, protected_date, kind)
  select p_user, d, case when v_grace and i = 1 then 'grace' else 'shield' end
  from unnest(v_missing) with ordinality u(d, i);
  if v_use_shields > 0 then
    update public.user_inventory set quantity = quantity - v_use_shields
    where user_id = p_user and item_id = 'streak-shield';
    update public.streaks set shields_used = shields_used + v_use_shields where user_id = p_user;
  end if;
  return jsonb_build_object('grace', v_grace, 'shields', v_use_shields);
end $$;

/**
 * The streak, recomputed: consecutive covered days (studied or protected)
 * ending today, or yesterday while today is still open. Only studied days
 * count. When the chain broke but the free protections could still bridge the
 * gap on the next valid day, the streak is "at risk" instead of lost.
 */
create or replace function private.compute_streak(p_user uuid)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  v_today date := private.today(p_user);
  v_day date;
  v_count int := 0;
  v_last date;
  v_missing int := 0;
  v_shields int;
  v_at_risk boolean := false;
  v_covered date[];
begin
  select array_agg(d order by d desc) into v_covered from (
    select goal_date as d from public.daily_goals where user_id = p_user and minimum_met and goal_date <= v_today
    union
    select protected_date from public.streak_protections where user_id = p_user and protected_date <= v_today) c;
  v_covered := coalesce(v_covered, '{}');
  v_last := (select max(goal_date) from public.daily_goals where user_id = p_user and minimum_met and goal_date <= v_today);

  if v_last is null then
    return jsonb_build_object('current', 0, 'at_risk', false, 'missing_days', 0, 'last_active_date', null, 'today', v_today);
  end if;

  -- Anchor: today if covered, else the last covered day if it is yesterday,
  -- else the last studied day when the gap since then can still be bridged.
  if v_today = any (v_covered) then
    v_day := v_today;
  elsif v_today - 1 = any (v_covered) then
    v_day := v_today - 1;
  else
    select count(*) into v_missing from generate_series(v_last + 1, v_today - 1, interval '1 day') d
    where not (d::date = any (v_covered));
    select coalesce(sum(quantity), 0) into v_shields
    from public.user_inventory where user_id = p_user and item_id = 'streak-shield';
    if v_missing > v_shields + (case when private.grace_available(p_user, v_last + 1) then 1 else 0 end) then
      return jsonb_build_object('current', 0, 'at_risk', false, 'missing_days', v_missing, 'last_active_date', v_last, 'today', v_today);
    end if;
    v_at_risk := true;
    v_day := v_last;
  end if;

  while v_day = any (v_covered) loop
    if exists (select 1 from public.daily_goals where user_id = p_user and goal_date = v_day and minimum_met) then
      v_count := v_count + 1;
    end if;
    v_day := v_day - 1;
  end loop;

  return jsonb_build_object('current', v_count, 'at_risk', v_at_risk, 'missing_days', v_missing,
                            'last_active_date', v_last, 'today', v_today);
end $$;

/** Recomputes and stores the streak cache; the best streak never goes down. */
create or replace function private.refresh_streak(p_user uuid)
returns jsonb language plpgsql set search_path = '' as $$
declare v_calc jsonb := private.compute_streak(p_user);
begin
  insert into public.streaks (user_id) values (p_user) on conflict do nothing;
  update public.streaks set
    current_streak = (v_calc->>'current')::int,
    best_streak = greatest(best_streak, (v_calc->>'current')::int),
    last_active_date = (v_calc->>'last_active_date')::date
  where user_id = p_user;
  return v_calc;
end $$;

/** A day just became valid: bridge the gaps around it, then recompute. */
create or replace function private.streak_on_valid_day(p_user uuid, p_day date)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_prev_streak int;
  v_kind text;
  v_prev date;
  v_next date;
  v_bridge jsonb;
  v_after jsonb;
  v_calc jsonb;
  v_status text;
begin
  insert into public.streaks (user_id) values (p_user) on conflict do nothing;
  select current_streak into v_prev_streak from public.streaks where user_id = p_user for update;

  -- A protected day that turns out studied gives its shield back.
  delete from public.streak_protections where user_id = p_user and protected_date = p_day returning kind into v_kind;
  if v_kind = 'shield' then
    insert into public.user_inventory (user_id, item_id, quantity) values (p_user, 'streak-shield', 1)
    on conflict (user_id, item_id) do update set quantity = public.user_inventory.quantity + 1;
    update public.streaks set shields_used = greatest(shields_used - 1, 0) where user_id = p_user;
  end if;

  select max(d) into v_prev from (
    select goal_date as d from public.daily_goals where user_id = p_user and minimum_met and goal_date < p_day
    union all
    select protected_date from public.streak_protections where user_id = p_user and protected_date < p_day) x;
  if v_prev is not null and p_day - v_prev > 1 then
    v_bridge := private.bridge_gap(p_user, v_prev, p_day);
  end if;

  -- Logged late: the day can also close a gap after it.
  select min(goal_date) into v_next from public.daily_goals
  where user_id = p_user and minimum_met and goal_date > p_day;
  if v_next is not null and v_next - p_day > 1 then
    v_after := private.bridge_gap(p_user, p_day, v_next);
  end if;

  v_calc := private.refresh_streak(p_user);
  v_status := case
    when v_bridge is not null and ((v_bridge->>'grace')::boolean or (v_bridge->>'shields')::int > 0) then 'preserved'
    when v_prev is null or p_day - v_prev <= 1 or v_bridge is not null then 'extended'
    else 'restarted' end;

  return jsonb_build_array(jsonb_build_object(
    'type', 'streak', 'current', (v_calc->>'current')::int, 'status', v_status,
    'previous', v_prev_streak, 'day', p_day,
    'shields_used', coalesce((v_bridge->>'shields')::int, 0) + coalesce((v_after->>'shields')::int, 0),
    'grace_used', coalesce((v_bridge->>'grace')::boolean, false) or coalesce((v_after->>'grace')::boolean, false)));
end $$;

/** Kept for older callers: the streak only moves through streak_on_valid_day. */
create or replace function private.touch_streak(p_user uuid, p_day date)
returns jsonb language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.streaks where user_id = p_user and last_active_date >= p_day) then return '[]'; end if;
  return private.streak_on_valid_day(p_user, p_day);
end $$;

/**
 * Adds to (or, with negative values, removes from) one day's totals and keeps
 * the day's status in sync. The daily-minimum coins are paid once per day.
 */
create or replace function private.record_day(
  p_user uuid, p_day date, p_minutes int default 0, p_exercises int default 0,
  p_attempts int default 0, p_exams int default 0, p_internal int default 0)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_goal public.daily_goals;
  v_valid boolean;
  v_events jsonb := '[]';
begin
  insert into public.daily_goals (user_id, goal_date, minutes_done, exercises_done, attempts_done, exams_done, internal_minutes)
  values (p_user, p_day, greatest(p_minutes, 0), greatest(p_exercises, 0), greatest(p_attempts, 0), greatest(p_exams, 0), greatest(p_internal, 0))
  on conflict (user_id, goal_date) do update set
    minutes_done = greatest(public.daily_goals.minutes_done + p_minutes, 0),
    exercises_done = greatest(public.daily_goals.exercises_done + p_exercises, 0),
    attempts_done = greatest(public.daily_goals.attempts_done + p_attempts, 0),
    exams_done = greatest(public.daily_goals.exams_done + p_exams, 0),
    internal_minutes = greatest(public.daily_goals.internal_minutes + p_internal, 0)
  returning * into v_goal;

  v_valid := private.day_is_valid(v_goal);
  if v_valid and not v_goal.minimum_met then
    update public.daily_goals set minimum_met = true where user_id = p_user and goal_date = p_day;
    v_events := v_events || jsonb_build_object('type', 'daily_minimum', 'day', p_day);
    if not exists (select 1 from public.coin_transactions
                   where user_id = p_user and source_type = 'daily_minimum' and source_id = p_day::text) then
      v_events := v_events || private.grant(p_user, 0, private.cfg('coins_daily_minimum'), 'Mínimo diário cumprido', 'daily_minimum', p_day::text);
    end if;
    v_events := v_events || private.streak_on_valid_day(p_user, p_day);
  elsif not v_valid and v_goal.minimum_met then
    -- An edited log took the day below the minimum: it no longer counts.
    update public.daily_goals set minimum_met = false where user_id = p_user and goal_date = p_day;
    perform private.refresh_streak(p_user);
  end if;
  return v_events;
end $$;

/** Today's activity (every older caller goes through here). */
create or replace function private.register_activity(p_user uuid, p_minutes int, p_exercises int)
returns jsonb language sql set search_path = '' as $$
  select private.record_day(p_user, private.today(p_user), p_minutes, p_exercises);
$$;

-- Wrong attempts, failed boss attacks and handed-in exams count for the day too.
create or replace function private.count_attempt()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Nested ifs: each table's row has different fields.
  if tg_table_name = 'exam_attempts' then
    perform private.record_day(new.user_id, private.today(new.user_id), p_exams => 1);
  elsif tg_table_name = 'mission_attempts' then
    if not new.correct then
      perform private.record_day(new.user_id, private.today(new.user_id), p_attempts => 1);
    end if;
  elsif tg_table_name = 'boss_attempts' then
    if new.damage = 0 then
      perform private.record_day(new.user_id, private.today(new.user_id), p_attempts => 1);
    end if;
  end if;
  return null;
end $$;

drop trigger if exists count_attempt on public.exam_attempts;
create trigger count_attempt after insert on public.exam_attempts for each row execute function private.count_attempt();
drop trigger if exists count_attempt on public.mission_attempts;
create trigger count_attempt after insert on public.mission_attempts for each row execute function private.count_attempt();
drop trigger if exists count_attempt on public.boss_attempts;
create trigger count_attempt after insert on public.boss_attempts for each row execute function private.count_attempt();

-- -----------------------------------------------------------------------------
-- Public streak API
-- -----------------------------------------------------------------------------
create or replace function public.get_streak()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_calc jsonb;
begin
  v_calc := private.refresh_streak(v_uid);
  return v_calc || jsonb_build_object(
    'best', (select best_streak from public.streaks where user_id = v_uid),
    'grace_available', private.grace_available(v_uid, (v_calc->>'today')::date),
    'shields', (select coalesce(sum(quantity), 0) from public.user_inventory where user_id = v_uid and item_id = 'streak-shield'),
    'today_valid', exists (select 1 from public.daily_goals where user_id = v_uid and goal_date = (v_calc->>'today')::date and minimum_met));
end $$;

-- -----------------------------------------------------------------------------
-- Time measured in the app: the client sends one pulse per active minute.
-- -----------------------------------------------------------------------------
create or replace function public.record_study_pulse(p_subject text default null, p_activity text default 'study')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_minute timestamptz := date_trunc('minute', now());
  -- A session that crosses midnight puts each minute on its own day.
  v_day date := private.local_day(v_uid, v_minute);
  v_events jsonb;
begin
  if p_subject is not null and not exists (select 1 from public.subjects where id = p_subject) then
    raise exception 'Área inválida';
  end if;
  insert into public.study_minutes (user_id, minute, day, subject_id, activity)
  values (v_uid, v_minute, v_day, p_subject, left(coalesce(nullif(trim(p_activity), ''), 'study'), 40))
  on conflict do nothing;
  if not found then
    return jsonb_build_object('counted', false, 'events', '[]'::jsonb);
  end if;
  v_events := private.record_day(v_uid, v_day, p_internal => 1);
  return jsonb_build_object('counted', true, 'events', v_events || private.check_achievements(v_uid));
end $$;

/** Minutes per day and area, split in measured (app) and logged (external). */
create or replace function public.get_study_time(p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  if p_to < p_from or p_to - p_from > 400 then raise exception 'Período inválido'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('day', day, 'subject_id', subject_id, 'internal', internal, 'external', external)
                     order by day, subject_id)
    from (
      select day, subject_id, sum(internal)::int as internal, sum(external)::int as external from (
        select m.day, m.subject_id, count(*) as internal, 0 as external
        from public.study_minutes m where m.user_id = v_uid and m.day between p_from and p_to
        group by m.day, m.subject_id
        union all
        select s.session_date, s.subject_id, 0, sum(s.minutes)
        from public.study_sessions s
        where s.user_id = v_uid and s.deleted_at is null and s.session_date between p_from and p_to
        group by s.session_date, s.subject_id) u
      group by day, subject_id) t), '[]');
end $$;

-- -----------------------------------------------------------------------------
-- External study: up to 7 days back; XP is paid on the day it is logged and
-- the daily XP cap counts the minutes logged that day.
-- -----------------------------------------------------------------------------
drop function if exists public.log_study_session(text, text, int, int, text, boolean);

create or replace function public.log_study_session(
  p_subject text, p_topic text, p_minutes int, p_exercises int, p_notes text, p_minimum boolean default false,
  p_date date default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_xp int;
  v_coins int;
  v_events jsonb;
  v_title text;
  v_today date;
  v_day date;
  v_done int;
begin
  perform private.lock_player(v_uid);
  v_today := private.today(v_uid);
  v_day := coalesce(p_date, v_today);
  if v_day > v_today or v_day < v_today - private.cfg('study_backdate_days') then
    raise exception 'Data inválida: registre estudos de hoje até % dias atrás', private.cfg('study_backdate_days') using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.subjects where id = p_subject) then
    raise exception 'Área inválida';
  end if;
  if p_minutes is null or p_minutes < 0 or p_minutes > private.cfg('max_session_minutes') then
    raise exception 'Duração inválida (0 a % minutos)', private.cfg('max_session_minutes');
  end if;
  if p_exercises is null or p_exercises < 0 or p_exercises > 200 then
    raise exception 'Quantidade de exercícios inválida';
  end if;
  if p_minutes = 0 and p_exercises = 0 then
    raise exception 'Registre minutos ou exercícios';
  end if;

  -- The cap counts what was logged today (whatever day it refers to), with the
  -- minutes as first logged: editing a session down does not free the cap.
  select coalesce(sum(coalesce(rewarded_minutes, minutes)), 0) into v_done from public.study_sessions
  where user_id = v_uid and private.local_day(v_uid, created_at) = v_today;
  if v_done + p_minutes > private.cfg('max_daily_study_minutes') then
    raise exception 'Limite de % minutos registrados por dia. Hoje você já registrou % minutos.',
      private.cfg('max_daily_study_minutes'), v_done using errcode = 'P0001';
  end if;
  if p_minimum and exists (
    select 1 from public.study_sessions where user_id = v_uid and session_date = v_day and mode = 'minimum' and deleted_at is null) then
    raise exception 'O Daily Minimum já foi registrado nesse dia' using errcode = 'P0001';
  end if;

  if p_minimum then
    v_xp := private.cfg('xp_daily_minimum');
    v_coins := 0;
    v_title := 'Daily Minimum';
  else
    v_xp := (p_minutes * private.cfg('xp_per_30_min')) / 30 + p_exercises * private.cfg('xp_logged_exercise');
    v_coins := (p_minutes / 10) * private.cfg('coins_per_10_min');
    v_title := 'Sessão de estudo';
  end if;
  if v_day < v_today then
    v_title := v_title || ' (' || to_char(v_day, 'DD/MM') || ')';
  end if;

  v_events := private.grant(v_uid, v_xp, v_coins, v_title, 'study_session');

  insert into public.study_sessions
    (user_id, subject_id, topic, minutes, exercises, mode, notes, session_date, xp_awarded, coins_awarded, rewarded_minutes)
  values (v_uid, p_subject, nullif(trim(p_topic), ''), p_minutes, p_exercises,
          case when p_minimum then 'minimum' else 'full' end, nullif(trim(p_notes), ''),
          v_day, private.sum_xp(v_events), v_coins, p_minutes);

  perform private.log_activity(v_uid, 'study', v_title, p_subject, nullif(trim(p_topic), ''),
    p_minutes, p_exercises, private.sum_xp(v_events), v_coins, nullif(trim(p_notes), ''));

  v_events := v_events
    || private.record_day(v_uid, v_day, p_minutes, p_exercises)
    || private.check_achievements(v_uid);
  return jsonb_build_object('events', v_events);
end $$;

/**
 * Fixes a logged session within study_edit_hours. XP and coins stay as first
 * paid; the day's totals (and so the streak) follow the corrected values.
 * p_delete removes it from the totals but keeps the row (deleted_at).
 */
create or replace function public.update_study_session(
  p_id uuid, p_subject text, p_topic text, p_minutes int, p_exercises int, p_notes text, p_delete boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_s public.study_sessions;
  v_minutes int;
  v_exercises int;
  v_events jsonb;
begin
  perform private.lock_player(v_uid);
  select * into v_s from public.study_sessions where id = p_id and user_id = v_uid and deleted_at is null for update;
  if not found then raise exception 'Registro não encontrado'; end if;
  if v_s.created_at < now() - make_interval(hours => private.cfg('study_edit_hours')) then
    raise exception 'Registros só podem ser editados nas primeiras % horas', private.cfg('study_edit_hours') using errcode = 'P0001';
  end if;

  if p_delete then
    v_minutes := 0;
    v_exercises := 0;
  else
    if not exists (select 1 from public.subjects where id = p_subject) then raise exception 'Área inválida'; end if;
    if p_minutes is null or p_minutes < 0 or p_minutes > private.cfg('max_session_minutes') then
      raise exception 'Duração inválida (0 a % minutos)', private.cfg('max_session_minutes');
    end if;
    if p_exercises is null or p_exercises < 0 or p_exercises > 200 then raise exception 'Quantidade de exercícios inválida'; end if;
    if p_minutes = 0 and p_exercises = 0 then raise exception 'Registre minutos ou exercícios'; end if;
    v_minutes := p_minutes;
    v_exercises := p_exercises;
  end if;

  update public.study_sessions set
    subject_id = case when p_delete then subject_id else p_subject end,
    topic = case when p_delete then topic else nullif(trim(p_topic), '') end,
    notes = case when p_delete then notes else nullif(trim(p_notes), '') end,
    minutes = v_minutes, exercises = v_exercises,
    updated_at = now(), deleted_at = case when p_delete then now() end
  where id = p_id;

  v_events := private.record_day(v_uid, v_s.session_date, v_minutes - v_s.minutes, v_exercises - v_s.exercises);
  return jsonb_build_object('events', v_events);
end $$;

-- -----------------------------------------------------------------------------
-- One-time backfill. The old counter never recorded which days a grace day or
-- a shield saved: replay the old rule over the studied days to rebuild them,
-- then recompute. The best streak never goes down.
-- -----------------------------------------------------------------------------
do $$
declare
  u record;
  d record;
  v_prev date;
  v_last_grace date;
  v_budget int;
  v_gap int;
  v_grace boolean;
begin
  for u in select s.user_id, s.shields_used from public.streaks s
           where not exists (select 1 from public.streak_protections p where p.user_id = s.user_id) loop
    v_prev := null;
    v_last_grace := null;
    v_budget := u.shields_used;
    for d in select goal_date from public.daily_goals where user_id = u.user_id and minimum_met order by goal_date loop
      if v_prev is not null and d.goal_date - v_prev > 1 then
        v_gap := d.goal_date - v_prev - 1;
        v_grace := v_last_grace is null or d.goal_date - v_last_grace >= private.cfg('streak_grace_every_days');
        if v_gap <= v_budget + (case when v_grace then 1 else 0 end) then
          insert into public.streak_protections (user_id, protected_date, kind)
          select u.user_id, (v_prev + i)::date, case when v_grace and i = 1 then 'grace' else 'shield' end
          from generate_series(1, v_gap) i
          on conflict do nothing;
          v_budget := v_budget - (v_gap - case when v_grace then 1 else 0 end);
          if v_grace then v_last_grace := d.goal_date; end if;
        end if;
      end if;
      v_prev := d.goal_date;
    end loop;
  end loop;
  -- The grace day now lives in streak_protections.
  update public.streaks set last_grace_date = null where last_grace_date is not null;
  perform private.refresh_streak(user_id) from public.streaks;
end $$;

-- -----------------------------------------------------------------------------
-- Privileges
-- -----------------------------------------------------------------------------
revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function
  public.log_study_session(text, text, int, int, text, boolean, date),
  public.update_study_session(uuid, text, text, int, int, text, boolean),
  public.get_streak(),
  public.record_study_pulse(text, text),
  public.get_study_time(date, date)
to authenticated;
