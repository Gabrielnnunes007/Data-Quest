-- =============================================================================
-- DATA QUEST - game engine
-- All rules that change player state live here, in the database, so they are
-- atomic (one transaction per action) and cannot be bypassed by the client.
-- Public functions are the RPC API; private.* are internal helpers.
-- Every function returns a list of "events" that the UI turns into feedback
-- (XP, coins, level up, achievements, unlocks, boss defeated...).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------

create or replace function private.cfg(p_key text)
returns int language sql stable set search_path = '' as $$
  select coalesce((select value::int from public.game_config where key = p_key), 0);
$$;

create or replace function private.require_user()
returns uuid language plpgsql stable set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Sessão expirada. Faça login novamente.' using errcode = '28000';
  end if;
  return v_uid;
end $$;

create or replace function private.today(p_user uuid)
returns date language sql stable set search_path = '' as $$
  select (now() at time zone coalesce(
    (select timezone from public.profiles where id = p_user), 'UTC'))::date;
$$;

-- Cumulative XP to reach level L is 50 * L * (L - 1): 0, 100, 300, 600, 1000...
create or replace function private.level_for_xp(p_xp int)
returns int language plpgsql immutable set search_path = '' as $$
declare v_level int := 1;
begin
  while 50 * (v_level + 1) * v_level <= p_xp loop
    v_level := v_level + 1;
  end loop;
  return v_level;
end $$;

create or replace function private.log_activity(
  p_user uuid, p_kind text, p_title text, p_subject text default null, p_topic text default null,
  p_minutes int default 0, p_exercises int default 0, p_xp int default 0, p_coins int default 0,
  p_note text default null)
returns void language sql set search_path = '' as $$
  insert into public.activity_log
    (user_id, activity_date, kind, title, subject_id, topic, minutes, exercises, xp, coins, note)
  values (p_user, private.today(p_user), p_kind, p_title, p_subject, p_topic,
          p_minutes, p_exercises, p_xp, p_coins, p_note);
$$;

create or replace function private.stage_subject(p_stage text)
returns text language sql stable set search_path = '' as $$
  select c.subject_id from public.campaign_stages s
  join public.campaigns c on c.id = s.campaign_id where s.id = p_stage;
$$;

create or replace function private.sum_xp(p_events jsonb)
returns int language sql immutable set search_path = '' as $$
  select coalesce(sum((e->>'amount')::int), 0)::int
  from jsonb_array_elements(p_events) e where e->>'type' = 'xp';
$$;

create or replace function private.sum_coins(p_events jsonb)
returns int language sql immutable set search_path = '' as $$
  select coalesce(sum((e->>'amount')::int), 0)::int
  from jsonb_array_elements(p_events) e where e->>'type' = 'coins';
$$;

-- -----------------------------------------------------------------------------
-- XP / coins / level
-- -----------------------------------------------------------------------------

create or replace function private.grant(
  p_user uuid, p_xp int, p_coins int, p_reason text, p_source_type text, p_source_id text default null)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_profile public.profiles;
  v_xp int := greatest(p_xp, 0);
  v_new_level int;
  v_bonus int := 0;
  v_title public.titles;
  v_events jsonb := '[]';
begin
  select * into v_profile from public.profiles where id = p_user for update;
  if not found then raise exception 'Perfil não encontrado'; end if;

  if v_xp > 0 and v_profile.xp_boost_until > now() then
    v_xp := round(v_xp * private.cfg('xp_boost_multiplier_pct') / 100.0);
  end if;

  if v_profile.coins + p_coins < 0 then
    raise exception 'Data Coins insuficientes' using errcode = 'P0001';
  end if;

  if v_xp > 0 then
    insert into public.xp_transactions (user_id, amount, reason, source_type, source_id)
    values (p_user, v_xp, p_reason, p_source_type, p_source_id);
    v_events := v_events || jsonb_build_object(
      'type', 'xp', 'amount', v_xp, 'reason', p_reason, 'boosted', v_xp <> p_xp);
  end if;

  if p_coins <> 0 then
    insert into public.coin_transactions (user_id, amount, reason, source_type, source_id)
    values (p_user, p_coins, p_reason, p_source_type, p_source_id);
    v_events := v_events || jsonb_build_object('type', 'coins', 'amount', p_coins, 'reason', p_reason);
  end if;

  v_new_level := private.level_for_xp(v_profile.xp_total + v_xp);

  if v_new_level > v_profile.level then
    v_bonus := private.cfg('coins_level_up') * (v_new_level - v_profile.level);
    insert into public.coin_transactions (user_id, amount, reason, source_type, source_id)
    values (p_user, v_bonus, 'Level up: nível ' || v_new_level, 'level_up', v_new_level::text);

    select * into v_title from public.titles
    where min_level <= v_new_level order by min_level desc limit 1;

    v_events := v_events || jsonb_build_object(
      'type', 'level_up',
      'from', v_profile.level,
      'to', v_new_level,
      'xp', v_xp,
      'bonus_coins', v_bonus,
      'new_title', case when v_title.id is distinct from v_profile.title_id then v_title.name end);
  end if;

  update public.profiles set
    xp_total = xp_total + v_xp,
    coins = coins + p_coins + v_bonus,
    level = v_new_level,
    title_id = coalesce(v_title.id, title_id)
  where id = p_user;

  return v_events;
end $$;

-- -----------------------------------------------------------------------------
-- Streak + daily minimum (non punitive)
-- -----------------------------------------------------------------------------

create or replace function private.touch_streak(p_user uuid, p_day date)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_streak public.streaks;
  v_gap int;
  v_missed int;
  v_shields int;
  v_grace boolean;
  v_use_grace int := 0;
  v_use_shields int := 0;
  v_current int;
  v_status text;
begin
  select * into v_streak from public.streaks where user_id = p_user for update;
  if not found then
    insert into public.streaks (user_id) values (p_user) returning * into v_streak;
  end if;

  if v_streak.last_active_date = p_day then return '[]'; end if;

  v_gap := p_day - v_streak.last_active_date;

  if v_streak.last_active_date is null or v_gap = 1 then
    v_current := v_streak.current_streak + 1;
    v_status := 'extended';
  else
    v_missed := v_gap - 1;
    select coalesce(sum(quantity), 0) into v_shields
    from public.user_inventory where user_id = p_user and item_id = 'streak-shield';
    v_grace := v_streak.last_grace_date is null
      or p_day - v_streak.last_grace_date >= private.cfg('streak_grace_every_days');

    if v_missed <= v_shields + (case when v_grace then 1 else 0 end) then
      v_use_grace := case when v_grace then 1 else 0 end;
      v_use_shields := v_missed - v_use_grace;
      if v_use_shields < 0 then v_use_grace := v_missed; v_use_shields := 0; end if;
      if v_use_shields > 0 then
        update public.user_inventory set quantity = quantity - v_use_shields
        where user_id = p_user and item_id = 'streak-shield';
      end if;
      v_current := v_streak.current_streak + 1;
      v_status := 'preserved';
    else
      v_current := 1;
      v_status := 'restarted';
    end if;
  end if;

  update public.streaks set
    current_streak = v_current,
    best_streak = greatest(best_streak, v_current),
    last_active_date = p_day,
    last_grace_date = case when v_use_grace > 0 then p_day else last_grace_date end,
    shields_used = shields_used + v_use_shields
  where user_id = p_user;

  return jsonb_build_array(jsonb_build_object(
    'type', 'streak', 'current', v_current, 'status', v_status,
    'previous', v_streak.current_streak,
    'shields_used', v_use_shields, 'grace_used', v_use_grace > 0));
end $$;

-- Adds today's effort; the first time the daily minimum is met, the streak moves.
create or replace function private.register_activity(p_user uuid, p_minutes int, p_exercises int)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_day date := private.today(p_user);
  v_goal public.daily_goals;
  v_events jsonb := '[]';
begin
  insert into public.daily_goals (user_id, goal_date, minutes_done, exercises_done)
  values (p_user, v_day, p_minutes, p_exercises)
  on conflict (user_id, goal_date) do update set
    minutes_done = public.daily_goals.minutes_done + excluded.minutes_done,
    exercises_done = public.daily_goals.exercises_done + excluded.exercises_done
  returning * into v_goal;

  if not v_goal.minimum_met and (
       v_goal.minutes_done >= private.cfg('daily_minimum_minutes')
    or v_goal.exercises_done >= private.cfg('daily_minimum_exercises')) then
    update public.daily_goals set minimum_met = true
    where user_id = p_user and goal_date = v_day;
    v_events := v_events
      || jsonb_build_object('type', 'daily_minimum')
      || private.grant(p_user, 0, private.cfg('coins_daily_minimum'), 'Mínimo diário cumprido', 'daily_minimum', v_day::text)
      || private.touch_streak(p_user, v_day);
  end if;

  return v_events;
end $$;

-- -----------------------------------------------------------------------------
-- Achievements (data driven: see achievements.condition)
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
    when 'projects_completed' then (
      select count(*) from public.projects where user_id = p_user and status = 'completed') >= v_gte
    when 'projects_published' then (
      select count(*) from public.projects where user_id = p_user and published_rewarded_at is not null) >= v_gte
    else false
  end;
end $$;

create or replace function private.check_achievements(p_user uuid)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_events jsonb := '[]';
  v_achievement public.achievements;
  v_found boolean;
  v_round int := 0;
begin
  -- Rewards from one achievement can unlock another (e.g. level), so iterate.
  loop
    v_found := false;
    v_round := v_round + 1;
    for v_achievement in
      select a.* from public.achievements a
      where not exists (
        select 1 from public.user_achievements ua
        where ua.user_id = p_user and ua.achievement_id = a.id)
      order by a.sort_order
    loop
      if private.achievement_met(p_user, v_achievement.condition) then
        v_found := true;
        insert into public.user_achievements (user_id, achievement_id) values (p_user, v_achievement.id);
        v_events := v_events || jsonb_build_object(
          'type', 'achievement', 'id', v_achievement.id, 'name', v_achievement.name,
          'icon', v_achievement.icon, 'rarity', v_achievement.rarity,
          'description', v_achievement.description);
        if v_achievement.xp_reward > 0 or v_achievement.coin_reward > 0 then
          v_events := v_events || private.grant(
            p_user, v_achievement.xp_reward, v_achievement.coin_reward,
            'Conquista: ' || v_achievement.name, 'achievement', v_achievement.id);
        end if;
        perform private.log_activity(p_user, 'achievement', 'Conquista: ' || v_achievement.name,
          p_xp => v_achievement.xp_reward, p_coins => v_achievement.coin_reward);
      end if;
    end loop;
    exit when not v_found or v_round >= 3;
  end loop;
  return v_events;
end $$;

-- -----------------------------------------------------------------------------
-- Campaign progression
-- -----------------------------------------------------------------------------

create or replace function private.unlock_next_stage(p_user uuid, p_stage text)
returns jsonb language plpgsql set search_path = '' as $$
declare v_next public.campaign_stages;
begin
  select n.* into v_next
  from public.campaign_stages cur
  join public.campaign_stages n on n.campaign_id = cur.campaign_id and n.position > cur.position
  where cur.id = p_stage and n.is_published
  order by n.position limit 1;

  if v_next.id is null then return '[]'; end if;

  insert into public.user_stage_progress (user_id, stage_id, status)
  values (p_user, v_next.id, 'available')
  on conflict do nothing;
  if not found then return '[]'; end if;

  return jsonb_build_array(jsonb_build_object(
    'type', 'stage_unlocked', 'stage_id', v_next.id, 'name', v_next.name, 'subtitle', v_next.subtitle));
end $$;

create or replace function private.complete_stage(p_user uuid, p_stage text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_stage public.campaign_stages;
  v_events jsonb := '[]';
begin
  update public.user_stage_progress set status = 'completed', completed_at = now()
  where user_id = p_user and stage_id = p_stage and status <> 'completed';
  if not found then return '[]'; end if;

  select * into v_stage from public.campaign_stages where id = p_stage;
  v_events := jsonb_build_array(jsonb_build_object(
      'type', 'stage_completed', 'stage_id', v_stage.id, 'name', v_stage.name))
    || private.grant(p_user, v_stage.xp_reward, v_stage.coin_reward, 'Fase concluída: ' || v_stage.name, 'stage', v_stage.id)
    || private.unlock_next_stage(p_user, p_stage);
  perform private.log_activity(p_user, 'stage', 'Fase concluída: ' || v_stage.name, private.stage_subject(v_stage.id), v_stage.name,
    p_xp => v_stage.xp_reward, p_coins => v_stage.coin_reward);
  return v_events;
end $$;

-- Called after a mission is completed: opens the exam (or boss / completion).
create or replace function private.advance_stage_after_missions(p_user uuid, p_stage text)
returns jsonb language plpgsql set search_path = '' as $$
declare v_status text;
begin
  select status into v_status from public.user_stage_progress
  where user_id = p_user and stage_id = p_stage for update;
  if v_status is distinct from 'available' then return '[]'; end if;

  if exists (
    select 1 from public.missions m where m.stage_id = p_stage
      and not exists (select 1 from public.user_missions um where um.user_id = p_user and um.mission_id = m.id)) then
    return '[]';
  end if;

  if exists (select 1 from public.exam_questions where stage_id = p_stage) then
    update public.user_stage_progress set status = 'exam' where user_id = p_user and stage_id = p_stage;
    return jsonb_build_array(jsonb_build_object('type', 'exam_unlocked', 'stage_id', p_stage));
  elsif exists (select 1 from public.bosses where stage_id = p_stage) then
    update public.user_stage_progress set status = 'boss' where user_id = p_user and stage_id = p_stage;
    return jsonb_build_array(jsonb_build_object('type', 'boss_unlocked', 'stage_id', p_stage));
  end if;
  return private.complete_stage(p_user, p_stage);
end $$;

create or replace function private.progress_recovery(p_user uuid, p_stage text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_quest public.recovery_quests;
  v_events jsonb := '[]';
begin
  for v_quest in
    update public.recovery_quests set progress = progress + 1
    where user_id = p_user and stage_id = p_stage and status = 'open'
    returning *
  loop
    v_events := v_events || jsonb_build_object(
      'type', 'recovery_progress', 'title', v_quest.title,
      'progress', least(v_quest.progress, v_quest.required), 'required', v_quest.required);
    if v_quest.progress >= v_quest.required then
      update public.recovery_quests set status = 'completed', completed_at = now() where id = v_quest.id;
      insert into public.user_inventory (user_id, item_id, quantity) values (p_user, 'hint-token', 1)
      on conflict (user_id, item_id) do update set quantity = public.user_inventory.quantity + 1;
      v_events := v_events
        || jsonb_build_object('type', 'recovery_completed', 'title', v_quest.title, 'boss_id', v_quest.boss_id)
        || jsonb_build_object('type', 'item', 'item_id', 'hint-token', 'name', 'Hint Token', 'quantity', 1)
        || private.grant(p_user, private.cfg('xp_recovery_quest'), 0, 'Recovery Quest: ' || v_quest.title, 'recovery', v_quest.id::text);
      perform private.log_activity(p_user, 'recovery', 'Recovery Quest concluída: ' || v_quest.title, private.stage_subject(v_quest.stage_id),
        p_xp => private.cfg('xp_recovery_quest'));
    end if;
  end loop;
  return v_events;
end $$;

-- -----------------------------------------------------------------------------
-- Player bootstrap (signup trigger + idempotent repair RPC)
-- -----------------------------------------------------------------------------

create or replace function private.bootstrap(p_user uuid, p_name text)
returns void language plpgsql set search_path = '' as $$
declare v_created boolean;
begin
  insert into public.profiles (id, display_name)
  values (p_user, left(coalesce(nullif(trim(p_name), ''), 'Aventureiro'), 40))
  on conflict (id) do nothing;
  v_created := found;

  insert into public.streaks (user_id) values (p_user) on conflict do nothing;

  -- First published stage of every published campaign is open.
  insert into public.user_stage_progress (user_id, stage_id, status)
  select p_user, s.id, 'available'
  from public.campaigns c
  join lateral (
    select id from public.campaign_stages
    where campaign_id = c.id and is_published order by position limit 1
  ) s on true
  where c.is_published
  on conflict do nothing;

  -- Newly published stages after already completed ones (content updates).
  insert into public.user_stage_progress (user_id, stage_id, status)
  select p_user, nxt.id, 'available'
  from public.user_stage_progress p
  join public.campaign_stages cur on cur.id = p.stage_id
  join lateral (
    select id from public.campaign_stages n
    where n.campaign_id = cur.campaign_id and n.position > cur.position and n.is_published
    order by n.position limit 1
  ) nxt on true
  where p.user_id = p_user and p.status = 'completed'
  on conflict do nothing;

  if v_created then
    insert into public.rewards (user_id, name, description, cost, category, icon)
    select p_user, name, description, cost, category, icon from public.default_rewards;

    insert into public.user_inventory (user_id, item_id, quantity)
    select p_user, id, (effect->>'starter')::int
    from public.inventory_items where coalesce((effect->>'starter')::int, 0) > 0
    on conflict do nothing;
  end if;
end $$;

create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.bootstrap(new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function public.bootstrap_player()
returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  perform private.bootstrap(v_uid, (select split_part(email, '@', 1) from auth.users where id = v_uid));
end $$;

-- -----------------------------------------------------------------------------
-- RPC: study sessions
-- -----------------------------------------------------------------------------

create or replace function public.log_study_session(
  p_subject text, p_topic text, p_minutes int, p_exercises int, p_notes text, p_minimum boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_xp int;
  v_coins int;
  v_events jsonb;
  v_title text;
begin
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

  if p_minimum then
    v_xp := private.cfg('xp_daily_minimum');
    v_coins := 0;
    v_title := 'Daily Minimum';
  else
    v_xp := (p_minutes * private.cfg('xp_per_30_min')) / 30 + p_exercises * private.cfg('xp_logged_exercise');
    v_coins := (p_minutes / 10) * private.cfg('coins_per_10_min');
    v_title := 'Sessão de estudo';
  end if;

  v_events := private.grant(v_uid, v_xp, v_coins, v_title, 'study_session');

  insert into public.study_sessions
    (user_id, subject_id, topic, minutes, exercises, mode, notes, session_date, xp_awarded, coins_awarded)
  values (v_uid, p_subject, nullif(trim(p_topic), ''), p_minutes, p_exercises,
          case when p_minimum then 'minimum' else 'full' end, nullif(trim(p_notes), ''),
          private.today(v_uid), private.sum_xp(v_events), v_coins);

  perform private.log_activity(v_uid, 'study', v_title, p_subject, nullif(trim(p_topic), ''),
    p_minutes, p_exercises, private.sum_xp(v_events), v_coins, nullif(trim(p_notes), ''));

  v_events := v_events
    || private.register_activity(v_uid, p_minutes, p_exercises)
    || private.check_achievements(v_uid);
  return jsonb_build_object('events', v_events);
end $$;

-- -----------------------------------------------------------------------------
-- RPC: verified exercises (missions)
-- -----------------------------------------------------------------------------

create or replace function public.submit_exercise(p_exercise text, p_fingerprint text, p_query text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_ex record;
  v_correct boolean;
  v_already boolean;
  v_xp int;
  v_events jsonb := '[]';
  v_gain jsonb;
begin
  select e.id, e.difficulty, e.mission_id, m.stage_id, m.position as mission_position,
         m.title as mission_title, m.xp_reward, m.coin_reward, s.name as stage_name
  into v_ex
  from public.exercises e
  join public.missions m on m.id = e.mission_id
  join public.campaign_stages s on s.id = m.stage_id
  where e.id = p_exercise;
  if not found then raise exception 'Exercício não encontrado'; end if;

  if not exists (select 1 from public.user_stage_progress where user_id = v_uid and stage_id = v_ex.stage_id) then
    raise exception 'Esta fase ainda está bloqueada';
  end if;
  if exists (
    select 1 from public.missions m
    where m.stage_id = v_ex.stage_id and m.position < v_ex.mission_position
      and not exists (select 1 from public.user_missions um where um.user_id = v_uid and um.mission_id = m.id)) then
    raise exception 'Complete as missões anteriores primeiro';
  end if;

  v_correct := p_fingerprint = (select fingerprint from private.exercise_keys where exercise_id = p_exercise);
  v_already := exists (
    select 1 from public.mission_attempts where user_id = v_uid and exercise_id = p_exercise and correct);

  insert into public.mission_attempts (user_id, exercise_id, mission_id, query, correct, is_review)
  values (v_uid, p_exercise, v_ex.mission_id, left(coalesce(p_query, ''), 20000), coalesce(v_correct, false), v_already);

  if not coalesce(v_correct, false) then
    return jsonb_build_object('correct', false, 'events', '[]'::jsonb);
  end if;

  if v_already then
    -- Review solve: no XP farming, but it counts for recovery quests and the daily minimum.
    v_events := private.progress_recovery(v_uid, v_ex.stage_id)
      || private.register_activity(v_uid, 0, 1);
    perform private.log_activity(v_uid, 'review', 'Revisão: ' || v_ex.mission_title, private.stage_subject(v_ex.stage_id), v_ex.stage_name, p_exercises => 1);
    return jsonb_build_object('correct', true, 'review', true, 'events', v_events || private.check_achievements(v_uid));
  end if;

  v_xp := case v_ex.difficulty
    when 'hard' then private.cfg('xp_exercise_hard')
    when 'medium' then private.cfg('xp_exercise_medium')
    else private.cfg('xp_exercise') end;
  v_gain := private.grant(v_uid, v_xp, private.cfg('coins_exercise'), 'Exercício: ' || v_ex.mission_title, 'exercise', p_exercise);
  v_events := v_gain;
  perform private.log_activity(v_uid, 'exercise', 'Exercício: ' || v_ex.mission_title, private.stage_subject(v_ex.stage_id), v_ex.stage_name,
    p_exercises => 1, p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain));
  v_events := v_events || private.register_activity(v_uid, 0, 1);

  if not exists (
    select 1 from public.exercises e
    where e.mission_id = v_ex.mission_id
      and not exists (select 1 from public.mission_attempts a
                      where a.user_id = v_uid and a.exercise_id = e.id and a.correct)) then
    insert into public.user_missions (user_id, mission_id) values (v_uid, v_ex.mission_id) on conflict do nothing;
    v_gain := private.grant(v_uid,
      coalesce(nullif(v_ex.xp_reward, 0), private.cfg('xp_mission')),
      coalesce(nullif(v_ex.coin_reward, 0), private.cfg('coins_mission')),
      'Missão: ' || v_ex.mission_title, 'mission', v_ex.mission_id);
    v_events := v_events
      || jsonb_build_object('type', 'mission_completed', 'mission_id', v_ex.mission_id, 'title', v_ex.mission_title)
      || v_gain;
    perform private.log_activity(v_uid, 'mission', 'Missão concluída: ' || v_ex.mission_title, private.stage_subject(v_ex.stage_id), v_ex.stage_name,
      p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain));
    v_events := v_events || private.advance_stage_after_missions(v_uid, v_ex.stage_id);
  end if;

  return jsonb_build_object('correct', true, 'review', false, 'events', v_events || private.check_achievements(v_uid));
end $$;

-- -----------------------------------------------------------------------------
-- RPC: exam mode
-- -----------------------------------------------------------------------------

create or replace function public.submit_exam(p_stage text, p_answers int[])
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_status text;
  v_stage public.campaign_stages;
  v_results jsonb;
  v_score int;
  v_total int;
  v_passed boolean;
  v_review text[];
  v_events jsonb := '[]';
  v_gain jsonb := '[]';
  v_boss public.bosses;
begin
  select * into v_stage from public.campaign_stages where id = p_stage;
  if not found then raise exception 'Fase não encontrada'; end if;

  select status into v_status from public.user_stage_progress
  where user_id = v_uid and stage_id = p_stage for update;
  if v_status is null or v_status = 'available' then
    raise exception 'O Modo Prova abre depois de completar todas as missões da fase';
  end if;

  select
    jsonb_agg(jsonb_build_object(
      'question_id', q.id,
      'correct', coalesce(p_answers[q.position] = a.correct_index, false),
      'skill', q.skill_tag,
      'explanation', a.explanation) order by q.position),
    count(*) filter (where p_answers[q.position] = a.correct_index),
    count(*),
    array_agg(distinct q.skill_tag) filter (where p_answers[q.position] is distinct from a.correct_index)
  into v_results, v_score, v_total, v_review
  from public.exam_questions q
  join private.exam_answers a on a.question_id = q.id
  where q.stage_id = p_stage;

  if v_total = 0 then raise exception 'Esta fase não possui prova'; end if;
  v_passed := v_score >= least(v_stage.exam_pass_score, v_total);

  insert into public.exam_attempts (user_id, stage_id, score, total, passed, review_skills)
  values (v_uid, p_stage, v_score, v_total, v_passed, coalesce(v_review, '{}'));

  if v_passed and v_status = 'exam' then
    v_gain := private.grant(v_uid, private.cfg('xp_exam_pass'), private.cfg('coins_exam_pass'),
      'Modo Prova: ' || v_stage.name, 'exam', p_stage);
    v_events := v_events || v_gain;
    update public.user_stage_progress set exam_passed_at = now()
    where user_id = v_uid and stage_id = p_stage;

    select * into v_boss from public.bosses where stage_id = p_stage;
    if v_boss.id is not null then
      update public.user_stage_progress set status = 'boss' where user_id = v_uid and stage_id = p_stage;
      v_events := v_events || jsonb_build_object(
        'type', 'boss_unlocked', 'stage_id', p_stage, 'boss_id', v_boss.id, 'name', v_boss.name);
    else
      v_events := v_events || private.complete_stage(v_uid, p_stage);
    end if;
  end if;

  perform private.log_activity(v_uid, 'exam',
    case when v_passed then 'Prova aprovada: ' else 'Prova: ' end || v_stage.name, private.stage_subject(v_stage.id), v_stage.name,
    p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain),
    p_note => v_score || '/' || v_total);

  -- Explanations are a reward for passing; otherwise only the skills to review.
  if not v_passed then
    select jsonb_agg(r - 'explanation') into v_results from jsonb_array_elements(v_results) r;
  end if;

  return jsonb_build_object(
    'score', v_score, 'total', v_total, 'passed', v_passed,
    'pass_score', least(v_stage.exam_pass_score, v_total),
    'results', v_results, 'review_skills', coalesce(to_jsonb(v_review), '[]'::jsonb),
    'events', v_events || private.check_achievements(v_uid));
end $$;

-- -----------------------------------------------------------------------------
-- RPC: boss battles
-- -----------------------------------------------------------------------------

create or replace function public.submit_boss_attempt(p_boss text, p_query text, p_fingerprints text[])
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_boss public.bosses;
  v_status text;
  v_state public.user_bosses;
  v_hits text[];
  v_hit_info jsonb;
  v_damage int;
  v_hp int;
  v_events jsonb := '[]';
  v_objective public.boss_objectives;
  v_stage_name text;
  v_was_defeated boolean;
begin
  select * into v_boss from public.bosses where id = p_boss;
  if not found then raise exception 'Boss não encontrado'; end if;

  select status into v_status from public.user_stage_progress where user_id = v_uid and stage_id = v_boss.stage_id;
  if v_status is null or v_status not in ('boss', 'completed') then
    raise exception 'Este boss ainda não foi desbloqueado. Passe no Modo Prova da fase.';
  end if;
  if coalesce(cardinality(p_fingerprints), 0) > 400 then
    raise exception 'Resultado grande demais para avaliar';
  end if;

  insert into public.user_bosses (user_id, boss_id, hp) values (v_uid, p_boss, v_boss.max_hp)
  on conflict do nothing;
  select * into v_state from public.user_bosses where user_id = v_uid and boss_id = p_boss for update;
  v_was_defeated := v_state.defeated_at is not null;

  select coalesce(array_agg(o.id order by o.position), '{}'),
         coalesce(sum(o.damage), 0),
         coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'label', o.label, 'damage', o.damage) order by o.position), '[]')
  into v_hits, v_damage, v_hit_info
  from public.boss_objectives o
  join private.boss_objective_keys k on k.objective_id = o.id
  where o.boss_id = p_boss
    and k.fingerprint = any(coalesce(p_fingerprints, '{}'))
    and not o.id = any(v_state.solved_objectives);

  v_hp := greatest(0, v_state.hp - v_damage);

  update public.user_bosses set
    hp = v_hp,
    solved_objectives = solved_objectives || v_hits,
    attempts = attempts + 1,
    misses_in_row = case when v_damage > 0 then 0 else misses_in_row + 1 end
  where user_id = v_uid and boss_id = p_boss
  returning * into v_state;

  insert into public.boss_attempts (user_id, boss_id, query, objectives_hit, damage, hp_after)
  values (v_uid, p_boss, left(coalesce(p_query, ''), 20000), v_hits, v_damage, v_hp);

  select name into v_stage_name from public.campaign_stages where id = v_boss.stage_id;
  perform private.log_activity(v_uid, 'boss', 'Batalha: ' || v_boss.name, private.stage_subject(v_boss.stage_id), v_stage_name,
    p_exercises => cardinality(v_hits), p_note => case when v_damage > 0 then '-' || v_damage || ' HP' else 'sem dano' end);

  if v_damage > 0 then
    v_events := v_events
      || jsonb_build_object('type', 'boss_damage', 'boss_id', p_boss, 'damage', v_damage, 'hp', v_hp)
      || private.register_activity(v_uid, 0, cardinality(v_hits));
  end if;

  if v_hp = 0 and not v_was_defeated then
    update public.user_bosses set defeated_at = now() where user_id = v_uid and boss_id = p_boss;
    v_events := v_events
      || jsonb_build_object('type', 'boss_defeated', 'boss_id', p_boss, 'name', v_boss.name,
                            'xp', v_boss.xp_reward, 'coins', v_boss.coin_reward)
      || private.grant(v_uid, v_boss.xp_reward, v_boss.coin_reward, 'Boss derrotado: ' || v_boss.name, 'boss', p_boss);
    perform private.log_activity(v_uid, 'boss_defeated', 'Boss derrotado: ' || v_boss.name, private.stage_subject(v_boss.stage_id), v_stage_name,
      p_xp => v_boss.xp_reward, p_coins => v_boss.coin_reward);
    v_events := v_events || private.complete_stage(v_uid, v_boss.stage_id);
  elsif v_damage = 0 and v_hp > 0
    and v_state.misses_in_row >= private.cfg('boss_misses_before_recovery')
    and not exists (select 1 from public.recovery_quests
                    where user_id = v_uid and boss_id = p_boss and status = 'open') then
    select * into v_objective from public.boss_objectives
    where boss_id = p_boss and not id = any(v_state.solved_objectives)
    order by position limit 1;

    insert into public.recovery_quests (user_id, boss_id, objective_id, stage_id, title, description, required)
    select v_uid, p_boss, v_objective.id, coalesce(v_objective.recovery_stage_id, v_boss.stage_id),
           'Reforço: ' || v_objective.skill_tag,
           'Revise a fase ' || s.name || ': resolva novamente ' || private.cfg('recovery_required_exercises')
             || ' exercícios já concluídos. Depois, volte para enfrentar ' || v_boss.name || '.',
           private.cfg('recovery_required_exercises')
    from public.campaign_stages s where s.id = coalesce(v_objective.recovery_stage_id, v_boss.stage_id);

    v_events := v_events || jsonb_build_object(
      'type', 'recovery_quest', 'boss_id', p_boss, 'skill', v_objective.skill_tag);
  end if;

  return jsonb_build_object(
    'hits', v_hit_info, 'damage', v_damage, 'hp', v_hp, 'max_hp', v_boss.max_hp,
    'defeated', v_hp = 0, 'events', v_events || private.check_achievements(v_uid));
end $$;

create or replace function public.get_boss_hints(p_boss text)
returns table (slot_id text, level int, title text, cost int, unlocked boolean, body text)
language sql stable security definer set search_path = '' as $$
  select s.id, s.level, s.title, s.cost, uh.slot_id is not null,
         case when uh.slot_id is not null then h.body end
  from public.boss_hint_slots s
  join private.boss_hints h on h.slot_id = s.id
  left join public.user_hints uh on uh.slot_id = s.id and uh.user_id = auth.uid()
  where s.boss_id = p_boss and auth.uid() is not null
  order by s.level;
$$;

create or replace function public.buy_hint(p_slot text, p_use_token boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_slot public.boss_hint_slots;
  v_boss public.bosses;
  v_events jsonb := '[]';
begin
  select * into v_slot from public.boss_hint_slots where id = p_slot;
  if not found then raise exception 'Dica não encontrada'; end if;
  select * into v_boss from public.bosses where id = v_slot.boss_id;

  if not exists (select 1 from public.user_stage_progress
                 where user_id = v_uid and stage_id = v_boss.stage_id and status in ('boss', 'completed')) then
    raise exception 'Boss bloqueado';
  end if;

  if not exists (select 1 from public.user_hints where user_id = v_uid and slot_id = p_slot) then
    if v_slot.level > 1 and not exists (
      select 1 from public.user_hints uh join public.boss_hint_slots s on s.id = uh.slot_id
      where uh.user_id = v_uid and s.boss_id = v_slot.boss_id and s.level = v_slot.level - 1) then
      raise exception 'Libere a dica anterior primeiro';
    end if;

    if p_use_token then
      update public.user_inventory set quantity = quantity - 1
      where user_id = v_uid and item_id = 'hint-token' and quantity > 0;
      if not found then raise exception 'Você não possui Hint Tokens'; end if;
      v_events := jsonb_build_array(jsonb_build_object('type', 'item_used', 'item_id', 'hint-token', 'name', 'Hint Token'));
    else
      v_events := private.grant(v_uid, 0, -v_slot.cost, 'Dica: ' || v_boss.name || ' #' || v_slot.level, 'hint', p_slot);
    end if;

    insert into public.user_hints (user_id, slot_id, paid_coins, used_token)
    values (v_uid, p_slot, case when p_use_token then 0 else v_slot.cost end, p_use_token);
  end if;

  return jsonb_build_object(
    'body', (select body from private.boss_hints where slot_id = p_slot),
    'events', v_events);
end $$;

-- -----------------------------------------------------------------------------
-- RPC: reward shop + inventory
-- -----------------------------------------------------------------------------

create or replace function public.redeem_reward(p_reward uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_reward public.rewards;
  v_events jsonb;
begin
  select * into v_reward from public.rewards
  where id = p_reward and user_id = v_uid and status = 'active';
  if not found then raise exception 'Recompensa não encontrada'; end if;

  v_events := private.grant(v_uid, 0, -v_reward.cost, 'Recompensa: ' || v_reward.name, 'reward', v_reward.id::text);
  insert into public.reward_redemptions (user_id, reward_id, reward_name, cost)
  values (v_uid, v_reward.id, v_reward.name, v_reward.cost);
  perform private.log_activity(v_uid, 'reward', 'Resgate: ' || v_reward.name, p_coins => -v_reward.cost);

  return jsonb_build_object('events', v_events || jsonb_build_object(
    'type', 'reward_redeemed', 'name', v_reward.name, 'cost', v_reward.cost));
end $$;

create or replace function public.buy_item(p_item text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_item public.inventory_items;
  v_events jsonb;
begin
  select * into v_item from public.inventory_items where id = p_item and price_coins is not null;
  if not found then raise exception 'Item indisponível'; end if;

  v_events := private.grant(v_uid, 0, -v_item.price_coins, 'Item: ' || v_item.name, 'item', p_item);
  insert into public.user_inventory (user_id, item_id, quantity) values (v_uid, p_item, 1)
  on conflict (user_id, item_id) do update set quantity = public.user_inventory.quantity + 1;
  perform private.log_activity(v_uid, 'item', 'Item comprado: ' || v_item.name, p_coins => -v_item.price_coins);

  return jsonb_build_object('events', v_events || jsonb_build_object(
    'type', 'item', 'item_id', p_item, 'name', v_item.name, 'quantity', 1));
end $$;

create or replace function public.use_item(p_item text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_item public.inventory_items;
  v_until timestamptz;
begin
  select * into v_item from public.inventory_items where id = p_item;
  if v_item.effect->>'kind' is distinct from 'xp_boost' then
    raise exception 'Este item é usado automaticamente';
  end if;

  update public.user_inventory set quantity = quantity - 1
  where user_id = v_uid and item_id = p_item and quantity > 0;
  if not found then raise exception 'Você não possui este item'; end if;

  update public.profiles
  set xp_boost_until = greatest(now(), coalesce(xp_boost_until, now()))
                       + make_interval(hours => coalesce((v_item.effect->>'hours')::int, 24))
  where id = v_uid
  returning xp_boost_until into v_until;
  perform private.log_activity(v_uid, 'item', 'XP Boost ativado');

  return jsonb_build_object('xp_boost_until', v_until, 'events', jsonb_build_array(
    jsonb_build_object('type', 'item_used', 'item_id', p_item, 'name', v_item.name)));
end $$;

-- -----------------------------------------------------------------------------
-- RPC: projects (Project Realm, prepared for V2)
-- -----------------------------------------------------------------------------

create or replace function public.claim_project_rewards(p_project uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_project public.projects;
  v_events jsonb := '[]';
begin
  select * into v_project from public.projects where id = p_project and user_id = v_uid for update;
  if not found then raise exception 'Projeto não encontrado'; end if;

  if v_project.status = 'completed' and v_project.rewarded_at is null then
    update public.projects set rewarded_at = now() where id = p_project;
    v_events := v_events || private.grant(v_uid, private.cfg('xp_project'), private.cfg('coins_project'),
      'Projeto concluído: ' || v_project.name, 'project', p_project::text);
    perform private.log_activity(v_uid, 'project', 'Projeto concluído: ' || v_project.name, 'projects',
      p_xp => private.cfg('xp_project'), p_coins => private.cfg('coins_project'));
  end if;

  if v_project.status = 'completed' and v_project.github_url ~ '^https://github\.com/'
     and v_project.published_rewarded_at is null then
    update public.projects set published_rewarded_at = now() where id = p_project;
    v_events := v_events || private.grant(v_uid, private.cfg('xp_project_published'), 0,
      'Projeto publicado: ' || v_project.name, 'project_published', p_project::text);
  end if;

  return jsonb_build_object('events', v_events || private.check_achievements(v_uid));
end $$;

-- -----------------------------------------------------------------------------
-- Function privileges
-- -----------------------------------------------------------------------------

revoke all on all functions in schema private from public, anon, authenticated;
revoke execute on all functions in schema public from public, anon;

grant usage on schema public to authenticated;
grant execute on function
  public.bootstrap_player(),
  public.log_study_session(text, text, int, int, text, boolean),
  public.submit_exercise(text, text, text),
  public.submit_exam(text, int[]),
  public.submit_boss_attempt(text, text, text[]),
  public.get_boss_hints(text),
  public.buy_hint(text, boolean),
  public.redeem_reward(uuid),
  public.buy_item(text),
  public.use_item(text),
  public.claim_project_rewards(uuid)
to authenticated;
