-- =============================================================================
-- DATA QUEST - every territory playable
--   * exercise kinds: sql | python | choice | answer | deliverable
--   * boss kinds: sql | python | quiz (objectives answered as choice/answer)
--   * datasets also ship as JSON tables for the in-browser Python sandbox
--   * several accepted fingerprints per exercise / objective
--   * achievement condition "bosses_all" (the FIRST DATA JOB gauntlet)
-- Safe to apply on top of 0001 and 0002, also on a database already in use.
-- =============================================================================

alter table public.datasets add column if not exists tables jsonb not null default '{}';

alter table public.exercises
  add column if not exists kind text not null default 'sql',
  add column if not exists options jsonb,
  add column if not exists context jsonb,
  add column if not exists answer_format text,
  add column if not exists starter_code text,
  add column if not exists checklist jsonb;
alter table public.exercises alter column dataset_id drop not null;
alter table public.exercises drop constraint if exists exercises_kind_check;
alter table public.exercises add constraint exercises_kind_check
  check (kind in ('sql', 'python', 'choice', 'answer', 'deliverable'));

alter table public.bosses
  add column if not exists kind text not null default 'sql',
  add column if not exists context jsonb;
alter table public.bosses alter column dataset_id drop not null;
alter table public.bosses drop constraint if exists bosses_kind_check;
alter table public.bosses add constraint bosses_kind_check check (kind in ('sql', 'python', 'quiz'));

alter table public.boss_objectives
  add column if not exists question text,
  add column if not exists options jsonb,
  add column if not exists answer_format text;
alter table public.boss_objectives drop constraint if exists boss_objectives_mode_check;
alter table public.boss_objectives add constraint boss_objectives_mode_check
  check (mode in ('column', 'resultset', 'choice', 'answer'));

-- Several accepted answers per exercise / objective.
alter table private.exercise_keys drop constraint if exists exercise_keys_pkey;
alter table private.exercise_keys add primary key (exercise_id, fingerprint);
alter table private.boss_objective_keys drop constraint if exists boss_objective_keys_pkey;
alter table private.boss_objective_keys add primary key (objective_id, fingerprint);

-- Shown after a correct answer; private so it cannot leak the answer.
create table if not exists private.exercise_explanations (
  exercise_id text primary key references public.exercises on delete cascade,
  body text not null
);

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
    else false
  end;
end $$;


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
begin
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
    v_events := private.progress_recovery(v_uid, v_ex.stage_id)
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


-- Re-assert function privileges (create or replace keeps them, this is belt and braces).
revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function
  public.submit_exercise(text, text, text),
  public.submit_boss_attempt(text, text, text[])
to authenticated;
