-- =============================================================================
-- DATA QUEST - hardening (revisão geral de 09/10)
-- Closes the XP/coin farming paths and races found in the code review, and
-- fixes a few engine details. No content changes. Safe to re-run.
-- =============================================================================

-- New limits (the seed keeps them in sync; inserted here so the migration works alone).
insert into public.game_config (key, value, description) values
  ('max_daily_study_minutes', 600, 'Minutos de estudo registrado por dia que rendem XP'),
  ('max_project_rewards_per_day', 1, 'Projetos recompensados a cada 24 horas'),
  ('boss_attempt_cooldown_seconds', 3, 'Intervalo mínimo entre dois ataques ao mesmo boss'),
  ('exam_retry_cooldown_seconds', 120, 'Espera depois de reprovar no Modo Prova'),
  ('timezone_change_days', 7, 'Dias entre duas trocas de fuso horário')
on conflict (key) do nothing;

-- Serializes the actions of one player, so two parallel requests cannot both
-- see "not solved yet" and both get paid.
create or replace function private.lock_player(p_user uuid)
returns void language sql set search_path = '' as $$
  select pg_advisory_xact_lock(hashtextextended('dq:player:' || p_user::text, 0));
$$;

-- -----------------------------------------------------------------------------
-- Time zone: only real zone names, and not changed every day. Every daily cap
-- depends on the player's "today".
-- -----------------------------------------------------------------------------
alter table public.profiles add column if not exists timezone_changed_at timestamptz;

create or replace function private.check_timezone()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.timezone is not distinct from old.timezone then return new; end if;
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.timezone) then
    raise exception 'Fuso horário inválido: %', new.timezone using errcode = '22023';
  end if;
  if old.timezone_changed_at is not null
     and old.timezone_changed_at > now() - make_interval(days => private.cfg('timezone_change_days')) then
    raise exception 'O fuso horário só pode ser trocado uma vez a cada % dias', private.cfg('timezone_change_days')
      using errcode = 'P0001';
  end if;
  new.timezone_changed_at := now();
  return new;
end $$;

drop trigger if exists check_timezone on public.profiles;
create trigger check_timezone before update of timezone on public.profiles
  for each row execute function private.check_timezone();

-- -----------------------------------------------------------------------------
-- Recovery Quests: each solved exercise counts once, and one quest per objective.
-- -----------------------------------------------------------------------------
alter table public.recovery_quests add column if not exists exercise_ids text[] not null default '{}';
drop function if exists private.progress_recovery(uuid, text);

create or replace function private.progress_recovery(p_user uuid, p_stage text, p_exercise text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_quest public.recovery_quests;
  v_events jsonb := '[]';
  v_gain jsonb;
begin
  for v_quest in
    update public.recovery_quests
    set progress = progress + 1, exercise_ids = exercise_ids || p_exercise
    where user_id = p_user and stage_id = p_stage and status = 'open'
      and not (p_exercise = any (exercise_ids))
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
        || jsonb_build_object('type', 'item', 'item_id', 'hint-token', 'name', 'Hint Token', 'quantity', 1);
      v_gain := private.grant(p_user, private.cfg('xp_recovery_quest'), 0, 'Recovery Quest: ' || v_quest.title, 'recovery', v_quest.id::text);
      v_events := v_events || v_gain;
      perform private.log_activity(p_user, 'recovery', 'Recovery Quest concluída: ' || v_quest.title, private.stage_subject(v_quest.stage_id),
        p_xp => private.sum_xp(v_gain));
    end if;
  end loop;
  return v_events;
end $$;

-- Streak: a day before the last active day (time zone change) changes nothing.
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

  if v_streak.last_active_date >= p_day then return '[]'; end if;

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

-- Activity log: record the XP actually granted (an XP boost raises it).
create or replace function private.complete_stage(p_user uuid, p_stage text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_stage public.campaign_stages;
  v_events jsonb := '[]';
  v_gain jsonb;
begin
  update public.user_stage_progress set status = 'completed', completed_at = now()
  where user_id = p_user and stage_id = p_stage and status <> 'completed';
  if not found then return '[]'; end if;

  select * into v_stage from public.campaign_stages where id = p_stage;
  v_gain := private.grant(p_user, v_stage.xp_reward, v_stage.coin_reward, 'Fase concluída: ' || v_stage.name, 'stage', v_stage.id);
  v_events := jsonb_build_array(jsonb_build_object(
      'type', 'stage_completed', 'stage_id', v_stage.id, 'name', v_stage.name))
    || v_gain
    || private.unlock_next_stage(p_user, p_stage);
  perform private.log_activity(p_user, 'stage', 'Fase concluída: ' || v_stage.name, private.stage_subject(v_stage.id), v_stage.name,
    p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain));
  return v_events;
end $$;

create or replace function private.check_achievements(p_user uuid)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_events jsonb := '[]';
  v_achievement public.achievements;
  v_found boolean;
  v_round int := 0;
  v_gain jsonb;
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
        v_gain := '[]';
        if v_achievement.xp_reward > 0 or v_achievement.coin_reward > 0 then
          v_gain := private.grant(
            p_user, v_achievement.xp_reward, v_achievement.coin_reward,
            'Conquista: ' || v_achievement.name, 'achievement', v_achievement.id);
          v_events := v_events || v_gain;
        end if;
        perform private.log_activity(p_user, 'achievement', 'Conquista: ' || v_achievement.name,
          p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain));
      end if;
    end loop;
    exit when not v_found or v_round >= 3;
  end loop;
  return v_events;
end $$;

-- -----------------------------------------------------------------------------
-- Exercises and drills: one action per player at a time (no double payment).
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
  v_explanation text;
  v_mission_new boolean := false;
begin
  perform private.lock_player(v_uid);

  select e.id, e.kind, e.answer_format, e.difficulty, e.mission_id, m.stage_id, m.position as mission_position,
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

  if v_ex.kind = 'deliverable' then
    -- Deliverables are self-directed work: the evidence (a link or a written
    -- answer) is required and stored, but cannot be auto-graded.
    v_correct := char_length(trim(coalesce(p_query, ''))) >= 15
      and (v_ex.answer_format is distinct from 'url' or trim(p_query) ~* '^https?://[^ ]+\.[^ ]+');
  else
    v_correct := exists (select 1 from private.exercise_keys
                         where exercise_id = p_exercise and fingerprint = p_fingerprint);
  end if;
  v_explanation := (select body from private.exercise_explanations where exercise_id = p_exercise);
  v_already := exists (
    select 1 from public.mission_attempts where user_id = v_uid and exercise_id = p_exercise and correct);

  insert into public.mission_attempts (user_id, exercise_id, mission_id, query, correct, is_review)
  values (v_uid, p_exercise, v_ex.mission_id, left(coalesce(p_query, ''), 20000), coalesce(v_correct, false), v_already);

  if not coalesce(v_correct, false) then
    return jsonb_build_object('correct', false, 'events', '[]'::jsonb);
  end if;

  if v_already then
    -- Review solve: no XP farming, but it counts for recovery quests and the daily minimum.
    v_events := private.progress_recovery(v_uid, v_ex.stage_id, p_exercise)
      || private.register_activity(v_uid, 0, 1);
    perform private.log_activity(v_uid, 'review', 'Revisão: ' || v_ex.mission_title, private.stage_subject(v_ex.stage_id), v_ex.stage_name, p_exercises => 1);
    return jsonb_build_object('correct', true, 'review', true, 'explanation', v_explanation, 'events', v_events || private.check_achievements(v_uid));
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
    v_mission_new := found;
  end if;
  -- Only the request that actually created the mission row pays for it.
  if v_mission_new then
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

  return jsonb_build_object('correct', true, 'review', false, 'explanation', v_explanation, 'events', v_events || private.check_achievements(v_uid));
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
  perform private.lock_player(v_uid);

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

create or replace function public.submit_review(p_exercise text, p_fingerprint text, p_query text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_today date := private.today(v_uid);
  v_card public.user_reviews;
  v_ex record;
  v_correct boolean;
  v_box int;
  v_due date;
  v_events jsonb := '[]';
  v_gain jsonb := '[]';
  v_rewarded int;
begin
  select * into v_card from public.user_reviews where user_id = v_uid and exercise_id = p_exercise for update;
  if not found then raise exception 'Este exercício ainda não está no seu Grimório'; end if;
  if v_card.due_on > v_today then
    raise exception 'Este card só volta para revisão em %', to_char(v_card.due_on, 'DD/MM');
  end if;

  select e.id, e.mission_id, m.title as mission_title, m.stage_id, s.name as stage_name
  into v_ex
  from public.exercises e
  join public.missions m on m.id = e.mission_id
  join public.campaign_stages s on s.id = m.stage_id
  where e.id = p_exercise;

  v_correct := exists (select 1 from private.exercise_keys where exercise_id = p_exercise and fingerprint = p_fingerprint);

  insert into public.mission_attempts (user_id, exercise_id, mission_id, query, correct, is_review)
  values (v_uid, p_exercise, v_ex.mission_id, left(coalesce(p_query, ''), 20000), v_correct, true);

  if v_correct then
    v_box := least(v_card.box + 1, 5);
  else
    v_box := 1;
  end if;
  v_due := v_today + private.review_interval(v_box);

  update public.user_reviews
  set box = v_box, due_on = v_due, reviews = reviews + 1,
      lapses = lapses + case when v_correct then 0 else 1 end, last_reviewed_at = now()
  where user_id = v_uid and exercise_id = p_exercise;

  if v_correct then
    select count(*) into v_rewarded from public.xp_transactions
    where user_id = v_uid and source_type = 'review'
      and (created_at at time zone coalesce((select timezone from public.profiles where id = v_uid), 'UTC'))::date = v_today;
    if v_rewarded < private.cfg('review_daily_rewarded') then
      v_gain := private.grant(v_uid, private.cfg('xp_review'), private.cfg('coins_review'), 'Grimório: ' || v_ex.mission_title, 'review', p_exercise);
    end if;
    v_events := v_gain
      || private.progress_recovery(v_uid, v_ex.stage_id, p_exercise)
      || private.register_activity(v_uid, 0, 1);
  end if;

  perform private.log_activity(v_uid, 'review',
    case when v_correct then 'Grimório: ' else 'Grimório (errou): ' end || v_ex.mission_title,
    private.stage_subject(v_ex.stage_id), v_ex.stage_name,
    p_exercises => case when v_correct then 1 else 0 end,
    p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain));

  return jsonb_build_object(
    'correct', v_correct, 'box', v_box, 'due_on', v_due,
    'explanation', case when v_correct then (select body from private.exercise_explanations where exercise_id = p_exercise) end,
    'events', v_events || private.check_achievements(v_uid));
end $$;

-- -----------------------------------------------------------------------------
-- Boss: no answer spraying on quiz bosses, a short cooldown between attacks,
-- and Recovery Quests that cannot be farmed.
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
  v_quiz boolean;
  v_gain jsonb;
begin
  select * into v_boss from public.bosses where id = p_boss;
  if not found then raise exception 'Boss não encontrado'; end if;

  select status into v_status from public.user_stage_progress where user_id = v_uid and stage_id = v_boss.stage_id;
  if v_status is null or v_status not in ('boss', 'completed') then
    raise exception 'Este boss ainda não foi desbloqueado. Passe no Modo Prova da fase.';
  end if;
  if v_boss.requires_boss_id is not null and not exists (
    select 1 from public.user_bosses
    where user_id = v_uid and boss_id = v_boss.requires_boss_id and defeated_at is not null) then
    raise exception 'O Modo Pesadelo abre depois que você derrota o boss normal desta fase.';
  end if;
  if coalesce(cardinality(p_fingerprints), 0) > 400 then
    raise exception 'Resultado grande demais para avaliar';
  end if;

  perform private.lock_player(v_uid);
  if exists (
    select 1 from public.boss_attempts where user_id = v_uid and boss_id = p_boss
      and created_at > now() - make_interval(secs => private.cfg('boss_attempt_cooldown_seconds'))) then
    raise exception 'Calma, aventureiro: espere alguns segundos entre um ataque e outro.' using errcode = 'P0001';
  end if;

  -- Quiz bosses get one answer per question: never a list of guesses.
  v_quiz := exists (select 1 from public.boss_objectives where boss_id = p_boss and mode in ('choice', 'answer'));
  if v_quiz then
    if coalesce(cardinality(p_fingerprints), 0) > (select count(*) from public.boss_objectives where boss_id = p_boss) then
      raise exception 'Envie uma resposta por pergunta' using errcode = 'P0001';
    end if;
    if exists (
      select 1 from public.boss_objectives o
      cross join lateral generate_series(1, greatest(jsonb_array_length(coalesce(o.options, '[]')), 1)) i
      where o.boss_id = p_boss and o.mode = 'choice'
        and encode(sha256(convert_to('c|' || o.id || '|' || i, 'UTF8')), 'hex') = any (p_fingerprints)
      group by o.id having count(*) > 1) then
      raise exception 'Envie uma resposta por pergunta' using errcode = 'P0001';
    end if;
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
  where o.boss_id = p_boss
    and exists (select 1 from private.boss_objective_keys k
                where k.objective_id = o.id and k.fingerprint = any(coalesce(p_fingerprints, '{}')))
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
                            'art_key', v_boss.art_key, 'xp', v_boss.xp_reward, 'coins', v_boss.coin_reward)
      || private.grant(v_uid, v_boss.xp_reward, v_boss.coin_reward, 'Boss derrotado: ' || v_boss.name, 'boss', p_boss);
    v_gain := (select coalesce(jsonb_agg(e), '[]') from jsonb_array_elements(v_events) e where e->>'reason' = 'Boss derrotado: ' || v_boss.name);
    perform private.log_activity(v_uid, 'boss_defeated', 'Boss derrotado: ' || v_boss.name, private.stage_subject(v_boss.stage_id), v_stage_name,
      p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain));
    -- Only the regular boss closes the stage; a nightmare is an optional rematch.
    if v_boss.requires_boss_id is null then
      v_events := v_events || private.complete_stage(v_uid, v_boss.stage_id);
    end if;
  elsif v_damage = 0 and v_hp > 0
    and v_state.misses_in_row >= private.cfg('boss_misses_before_recovery')
    and not exists (select 1 from public.recovery_quests
                    where user_id = v_uid and boss_id = p_boss and status = 'open') then
    -- One quest per objective, ever: the next miss streak starts from zero.
    update public.user_bosses set misses_in_row = 0 where user_id = v_uid and boss_id = p_boss;
    select * into v_objective from public.boss_objectives o
    where o.boss_id = p_boss and not o.id = any(v_state.solved_objectives)
      and not exists (select 1 from public.recovery_quests q
                      where q.user_id = v_uid and q.boss_id = p_boss and q.objective_id = o.id)
    order by o.position limit 1;
  end if;

  if v_objective.id is not null then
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

-- -----------------------------------------------------------------------------
-- Modo Prova: a failed attempt shows the skills to review, not which answers
-- were right, and the next attempt waits a little.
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
  if exists (
    select 1 from public.exam_attempts where user_id = v_uid and stage_id = p_stage and not passed
      and created_at > now() - make_interval(secs => private.cfg('exam_retry_cooldown_seconds'))) then
    raise exception 'Revise as habilidades indicadas antes de tentar de novo: a próxima tentativa abre em % minutos.',
      ceil(private.cfg('exam_retry_cooldown_seconds') / 60.0) using errcode = 'P0001';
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

    select * into v_boss from public.bosses where stage_id = p_stage and requires_boss_id is null;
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

  -- Per-question results are a reward for passing; otherwise only the skills to
  -- review (showing which answers were right would reveal the key in a few tries).
  if not v_passed then
    v_results := '[]';
  end if;

  return jsonb_build_object(
    'score', v_score, 'total', v_total, 'passed', v_passed,
    'pass_score', least(v_stage.exam_pass_score, v_total),
    'results', v_results, 'review_skills', coalesce(to_jsonb(v_review), '[]'::jsonb),
    'events', v_events || private.check_achievements(v_uid));
end $$;

-- -----------------------------------------------------------------------------
-- Study sessions: a daily cap on rewarded minutes, and Daily Minimum once a day.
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
  v_today date;
  v_done int;
begin
  perform private.lock_player(v_uid);
  v_today := private.today(v_uid);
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

  select coalesce(sum(minutes), 0) into v_done from public.study_sessions
  where user_id = v_uid and session_date = v_today;
  if v_done + p_minutes > private.cfg('max_daily_study_minutes') then
    raise exception 'Limite de % minutos registrados por dia. Hoje você já registrou % minutos.',
      private.cfg('max_daily_study_minutes'), v_done using errcode = 'P0001';
  end if;
  if p_minimum and exists (
    select 1 from public.study_sessions where user_id = v_uid and session_date = v_today and mode = 'minimum') then
    raise exception 'O Daily Minimum já foi registrado hoje' using errcode = 'P0001';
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
          v_today, private.sum_xp(v_events), v_coins);

  perform private.log_activity(v_uid, 'study', v_title, p_subject, nullif(trim(p_topic), ''),
    p_minutes, p_exercises, private.sum_xp(v_events), v_coins, nullif(trim(p_notes), ''));

  v_events := v_events
    || private.register_activity(v_uid, p_minutes, p_exercises)
    || private.check_achievements(v_uid);
  return jsonb_build_object('events', v_events);
end $$;

-- -----------------------------------------------------------------------------
-- Projects are self-reported: at most one rewarded project per 24 hours, so
-- deleting and re-creating a project does not pay again and again.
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
  perform private.lock_player(v_uid);

  if v_project.status = 'completed' and v_project.rewarded_at is null and (
    select count(*) from public.xp_transactions where user_id = v_uid and source_type = 'project'
      and created_at > now() - interval '24 hours') >= private.cfg('max_project_rewards_per_day') then
    raise exception 'Você já recebeu a recompensa de um projeto nas últimas 24 horas. Tente de novo amanhã.' using errcode = 'P0001';
  end if;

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
-- Simulado: a test finished long after its deadline gives no reward (no banking
-- tests for another day), and expired tests are closed when a new one starts.
-- -----------------------------------------------------------------------------
create or replace function public.finish_mock_test(p_test uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_test public.mock_tests;
  v_score int;
  v_pct int;
  v_passed boolean;
  v_rewarded int;
  v_gain jsonb := '[]';
  v_campaign text;
begin
  select * into v_test from public.mock_tests where id = p_test and user_id = v_uid for update;
  if not found then raise exception 'Simulado não encontrado'; end if;
  if v_test.finished_at is not null then
    return private.mock_test_view(p_test) || jsonb_build_object('events', '[]'::jsonb);
  end if;

  select count(*) filter (where correct) into v_score from private.mock_test_answers where test_id = p_test;
  v_pct := (100 * v_score) / v_test.total;
  v_passed := v_pct >= private.cfg('mock_pass_pct');

  -- Rewards for the first few tests of the day only: practice is free, farming is not.
  select count(*) into v_rewarded from public.mock_tests
  where user_id = v_uid and finished_at is not null and xp > 0
    and (finished_at at time zone coalesce((select timezone from public.profiles where id = v_uid), 'UTC'))::date = private.today(v_uid);
  select name into v_campaign from public.campaigns where id = v_test.campaign_id;
  if v_rewarded < private.cfg('mock_daily_rewarded') and v_score > 0
     and now() <= v_test.deadline + interval '10 minutes' then
    v_gain := private.grant(v_uid,
      v_score * private.cfg('xp_mock_correct') + case when v_passed then private.cfg('xp_mock_pass_bonus') else 0 end,
      v_score * private.cfg('coins_mock_correct'),
      'Simulado: ' || v_campaign, 'mock_test', p_test::text);
  end if;

  update public.mock_tests
  set finished_at = now(), score = v_score, xp = private.sum_xp(v_gain)
  where id = p_test;

  perform private.log_activity(v_uid, 'mock', 'Simulado: ' || v_campaign,
    (select subject_id from public.campaigns where id = v_test.campaign_id), null,
    p_exercises => v_score, p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain),
    p_note => v_score || '/' || v_test.total);

  return private.mock_test_view(p_test) || jsonb_build_object(
    'passed', v_passed, 'pass_pct', private.cfg('mock_pass_pct'),
    'events', v_gain || case when v_score > 0 then private.register_activity(v_uid, 0, v_score) else '[]'::jsonb end
              || private.check_achievements(v_uid));
end $$;

create or replace function public.start_mock_test(p_campaign text, p_size int default 10, p_minutes int default 30)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_open uuid;
  v_ids text[];
  v_size int := greatest(5, least(coalesce(p_size, 10), 20));
  v_minutes int := greatest(10, least(coalesce(p_minutes, 30), 90));
  v_id uuid;
begin
  -- Expired and never handed in: closed with the answers saved in time, no reward.
  update public.mock_tests t set finished_at = now(), xp = 0,
    score = (select count(*) from private.mock_test_answers a where a.test_id = t.id and a.correct)
  where t.user_id = v_uid and t.finished_at is null and t.deadline + interval '10 minutes' < now();

  select id into v_open from public.mock_tests
  where user_id = v_uid and finished_at is null and deadline > now()
  order by started_at desc limit 1;
  if v_open is not null then return private.mock_test_view(v_open); end if;

  -- Only content the player has already studied: exercises of completed missions.
  select array_agg(id) into v_ids from (
    select e.id from public.exercises e
    join public.missions m on m.id = e.mission_id
    join public.campaign_stages s on s.id = m.stage_id
    join public.user_missions um on um.mission_id = m.id and um.user_id = v_uid
    where s.campaign_id = p_campaign and e.kind <> 'deliverable'
    order by random()
    limit v_size) pick;

  if coalesce(cardinality(v_ids), 0) < 5 then
    raise exception 'Complete mais missões deste território para liberar o simulado (mínimo de 5 exercícios estudados)';
  end if;

  insert into public.mock_tests (user_id, campaign_id, exercise_ids, minutes, deadline, total)
  values (v_uid, p_campaign, v_ids, v_minutes, now() + make_interval(mins => v_minutes), cardinality(v_ids))
  returning id into v_id;
  return private.mock_test_view(v_id);
end $$;

-- Mapa de Fraquezas: attacks on an already defeated boss are not misses.
create or replace function public.get_weakness_map()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  return jsonb_build_object(
    'stages', (select coalesce(jsonb_agg(row_to_json(x) order by x.sort_order, x.position), '[]') from (
      select s.id as stage_id, c.sort_order, s.position,
        (select count(*) from public.mission_attempts a join public.missions m on m.id = a.mission_id
          where a.user_id = v_uid and m.stage_id = s.id and not a.is_review) as mission_attempts,
        (select count(*) from public.mission_attempts a join public.missions m on m.id = a.mission_id
          where a.user_id = v_uid and m.stage_id = s.id and not a.is_review and a.correct) as mission_solved,
        (select count(*) from public.mission_attempts a join public.missions m on m.id = a.mission_id
          join public.exercises e on e.id = a.exercise_id
          where a.user_id = v_uid and m.stage_id = s.id and a.is_review and e.kind <> 'deliverable') as review_attempts,
        (select count(*) from public.mission_attempts a join public.missions m on m.id = a.mission_id
          join public.exercises e on e.id = a.exercise_id
          where a.user_id = v_uid and m.stage_id = s.id and a.is_review and e.kind <> 'deliverable' and a.correct) as review_correct,
        (select count(*) from public.exam_attempts x where x.user_id = v_uid and x.stage_id = s.id) as exam_attempts,
        (select max(100 * x.score / nullif(x.total, 0)) from public.exam_attempts x where x.user_id = v_uid and x.stage_id = s.id) as exam_best_pct,
        (select 100 * x.score / nullif(x.total, 0) from public.exam_attempts x where x.user_id = v_uid and x.stage_id = s.id
          order by x.created_at desc limit 1) as exam_last_pct,
        (select count(*) from public.boss_attempts b join public.bosses bo on bo.id = b.boss_id
          where b.user_id = v_uid and bo.stage_id = s.id and bo.requires_boss_id is null
            and not exists (select 1 from public.user_bosses ub where ub.user_id = v_uid and ub.boss_id = b.boss_id
                              and ub.defeated_at < b.created_at)) as boss_attempts,
        (select count(*) from public.boss_attempts b join public.bosses bo on bo.id = b.boss_id
          where b.user_id = v_uid and bo.stage_id = s.id and bo.requires_boss_id is null and b.damage = 0
            and not exists (select 1 from public.user_bosses ub where ub.user_id = v_uid and ub.boss_id = b.boss_id
                              and ub.defeated_at < b.created_at)) as boss_misses,
        -- Every question of a finished test counts; an unanswered one is a miss.
        (select count(*) from public.mock_tests t cross join unnest(t.exercise_ids) q(id)
          join public.exercises e on e.id = q.id join public.missions m on m.id = e.mission_id
          where t.user_id = v_uid and t.finished_at is not null and m.stage_id = s.id) as mock_answers,
        (select count(*) from public.mock_tests t cross join unnest(t.exercise_ids) q(id)
          join public.exercises e on e.id = q.id join public.missions m on m.id = e.mission_id
          join private.mock_test_answers a on a.test_id = t.id and a.exercise_id = q.id
          where t.user_id = v_uid and t.finished_at is not null and m.stage_id = s.id and a.correct) as mock_correct,
        (select count(*) from public.user_reviews r join public.exercises e on e.id = r.exercise_id
          join public.missions m on m.id = e.mission_id
          where r.user_id = v_uid and m.stage_id = s.id and r.due_on <= private.today(v_uid)) as reviews_due
      from public.user_stage_progress p
      join public.campaign_stages s on s.id = p.stage_id
      join public.campaigns c on c.id = s.campaign_id
      where p.user_id = v_uid) x),
    'weak_skills', (select coalesce(jsonb_agg(w order by w.misses desc, w.skill), '[]') from (
      select x.stage_id, k.skill, count(*) as misses
      from public.exam_attempts x, unnest(x.review_skills) k(skill)
      where x.user_id = v_uid
      group by x.stage_id, k.skill
      order by count(*) desc, k.skill
      limit 8) w));
end $$;

-- -----------------------------------------------------------------------------
-- Privileges. Tables created after the first migration kept Supabase's default
-- write grants (RLS blocked the writes, but one permissive policy would open them).
-- -----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['user_reviews', 'mock_tests', 'drills', 'drill_attempts', 'user_drills', 'daily_challenge_results'] loop
    execute format('revoke all on public.%I from anonymous, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;

revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function
  public.log_study_session(text, text, int, int, text, boolean),
  public.submit_exercise(text, text, text),
  public.submit_exam(text, int[]),
  public.submit_boss_attempt(text, text, text[]),
  public.claim_project_rewards(uuid),
  public.submit_review(text, text, text),
  public.start_mock_test(text, int, int),
  public.finish_mock_test(uuid),
  public.get_weakness_map(),
  public.submit_drill_step(text, text, text)
to authenticated;
