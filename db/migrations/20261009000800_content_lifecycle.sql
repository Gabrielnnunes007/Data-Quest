-- =============================================================================
-- DATA QUEST - content lifecycle and Modo Prova sorteado (Etapa 1 da Especificação Mestra)
--
-- * Content is never deleted again: rows removed from /content get archived_at
--   and leave the game, but the player's history that points at them stays.
-- * Player history no longer cascades from content: a content delete now fails
--   instead of silently erasing attempts, missions and bosses already won.
-- * Missions 4 and 5 of the initial stages become optional (bonus) missions.
-- * Modo Prova draws 5 of the stage's questions per attempt; 80% passes (4 of 5);
--   no waiting time after a failed attempt.
-- Safe to re-run.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- New columns
-- -----------------------------------------------------------------------------
alter table public.exercises       add column if not exists archived_at timestamptz;
alter table public.exam_questions  add column if not exists archived_at timestamptz;
alter table public.boss_objectives add column if not exists archived_at timestamptz;
alter table public.boss_hint_slots add column if not exists archived_at timestamptz;
alter table public.missions        add column if not exists archived_at timestamptz;
alter table public.bosses          add column if not exists archived_at timestamptz;

alter table public.missions add column if not exists is_optional boolean not null default false;
-- The questions each attempt was graded on (null for the old 10-question attempts).
alter table public.exam_attempts add column if not exists question_ids text[];
alter table public.campaign_stages add column if not exists tier text;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'campaign_stages_tier_check') then
    alter table public.campaign_stages add constraint campaign_stages_tier_check
      check (tier is null or tier in ('inicial', 'intermediario', 'avancado'));
  end if;
end $$;

insert into public.game_config (key, value, description) values
  ('exam_questions_per_attempt', 5, 'Questões sorteadas em cada tentativa do Modo Prova'),
  ('exam_pass_percent', 80, 'Percentual de acertos para passar no Modo Prova')
on conflict (key) do nothing;
update public.game_config set value = 0 where key = 'exam_retry_cooldown_seconds' and value <> 0;

-- -----------------------------------------------------------------------------
-- Player history must never be erased by a content change: every foreign key
-- from a history table to a content table becomes ON DELETE RESTRICT. Answer
-- keys, explanations and hints are content themselves and keep cascading.
-- -----------------------------------------------------------------------------
do $$
declare
  r record;
  v_content regclass[] := array[
    'public.campaigns', 'public.campaign_stages', 'public.missions', 'public.exercises',
    'public.exam_questions', 'public.bosses', 'public.boss_objectives',
    'public.boss_hint_slots', 'public.drills', 'public.datasets']::regclass[];
  v_content_children regclass[] := array[
    'private.exercise_keys', 'private.exercise_explanations', 'private.exam_answers',
    'private.boss_objective_keys', 'private.boss_hints']::regclass[];
begin
  for r in
    select c.conname, c.conrelid::regclass as tbl, pg_get_constraintdef(c.oid) as def
    from pg_constraint c
    where c.contype = 'f' and c.confdeltype = 'c'
      and c.confrelid = any (v_content)
      and not c.conrelid = any (v_content)
      and not c.conrelid = any (v_content_children)
  loop
    execute format('alter table %s drop constraint %I', r.tbl, r.conname);
    execute format('alter table %s add constraint %I %s', r.tbl, r.conname,
                   replace(r.def, 'ON DELETE CASCADE', 'ON DELETE RESTRICT'));
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- Modo Prova draw: the questions of the player's current attempt. Kept until the
-- attempt is handed in, so reloading the page never re-rolls an easier set.
-- -----------------------------------------------------------------------------
create table if not exists public.exam_draws (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  stage_id text not null references public.campaign_stages on delete restrict,
  question_ids text[] not null,
  created_at timestamptz not null default now(),
  primary key (user_id, stage_id)
);
alter table public.exam_draws enable row level security;
revoke all on public.exam_draws from anonymous, authenticated;
grant select on public.exam_draws to authenticated;
drop policy if exists "owner can read" on public.exam_draws;
create policy "owner can read" on public.exam_draws for select to authenticated using (user_id = (select app.uid()));

-- -----------------------------------------------------------------------------
-- Stage progression: only required, active missions gate the exam.
-- -----------------------------------------------------------------------------
create or replace function private.advance_stage_after_missions(p_user uuid, p_stage text)
returns jsonb language plpgsql set search_path = '' as $$
declare v_status text;
begin
  select status into v_status from public.user_stage_progress
  where user_id = p_user and stage_id = p_stage for update;
  if v_status is distinct from 'available' then return '[]'; end if;

  if exists (
    select 1 from public.missions m
    where m.stage_id = p_stage and not m.is_optional and m.archived_at is null
      and not exists (select 1 from public.user_missions um where um.user_id = p_user and um.mission_id = m.id)) then
    return '[]';
  end if;

  if exists (select 1 from public.exam_questions where stage_id = p_stage and archived_at is null) then
    update public.user_stage_progress set status = 'exam' where user_id = p_user and stage_id = p_stage;
    return jsonb_build_array(jsonb_build_object('type', 'exam_unlocked', 'stage_id', p_stage));
  elsif exists (select 1 from public.bosses where stage_id = p_stage and archived_at is null) then
    update public.user_stage_progress set status = 'boss' where user_id = p_user and stage_id = p_stage;
    return jsonb_build_array(jsonb_build_object('type', 'boss_unlocked', 'stage_id', p_stage));
  end if;
  return private.complete_stage(p_user, p_stage);
end $$;

-- Re-checks every open stage after a content change (missions turned optional
-- or archived). Only moves players forward; called by the migration and the seed.
create or replace function private.reconcile_stage_progress()
returns int language plpgsql set search_path = '' as $$
declare
  r record;
  v_moved int := 0;
begin
  for r in
    select p.user_id, p.stage_id from public.user_stage_progress p
    where p.status = 'available'
      and exists (select 1 from public.missions m where m.stage_id = p.stage_id and not m.is_optional and m.archived_at is null)
      and not exists (
        select 1 from public.missions m
        where m.stage_id = p.stage_id and not m.is_optional and m.archived_at is null
          and not exists (select 1 from public.user_missions um where um.user_id = p.user_id and um.mission_id = m.id))
  loop
    if jsonb_array_length(private.advance_stage_after_missions(r.user_id, r.stage_id)) > 0 then
      v_moved := v_moved + 1;
    end if;
  end loop;
  return v_moved;
end $$;

-- -----------------------------------------------------------------------------
-- Exercises: archived ones cannot be played; optional missions do not block
-- the required ones, and a mission is complete when its active exercises are.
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

  select e.id, e.kind, e.answer_format, e.difficulty, e.mission_id, e.archived_at, m.stage_id, m.position as mission_position,
         m.is_optional as mission_optional, m.archived_at as mission_archived_at,
         m.title as mission_title, m.xp_reward, m.coin_reward, s.name as stage_name
  into v_ex
  from public.exercises e
  join public.missions m on m.id = e.mission_id
  join public.campaign_stages s on s.id = m.stage_id
  where e.id = p_exercise;
  if not found then raise exception 'Exercício não encontrado'; end if;
  if v_ex.archived_at is not null or v_ex.mission_archived_at is not null then
    raise exception 'Este exercício foi aposentado e não vale mais pontos' using errcode = 'P0001';
  end if;

  if not exists (select 1 from public.user_stage_progress where user_id = v_uid and stage_id = v_ex.stage_id) then
    raise exception 'Esta fase ainda está bloqueada';
  end if;
  -- Required missions follow each other; an optional (bonus) mission also needs
  -- the bonus missions before it.
  if exists (
    select 1 from public.missions m
    where m.stage_id = v_ex.stage_id and m.position < v_ex.mission_position
      and m.archived_at is null and (not m.is_optional or v_ex.mission_optional)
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
    where e.mission_id = v_ex.mission_id and e.archived_at is null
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
      || jsonb_build_object('type', 'mission_completed', 'mission_id', v_ex.mission_id, 'title', v_ex.mission_title,
                            'optional', v_ex.mission_optional)
      || v_gain;
    perform private.log_activity(v_uid, 'mission', 'Missão concluída: ' || v_ex.mission_title, private.stage_subject(v_ex.stage_id), v_ex.stage_name,
      p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain));
    v_events := v_events || private.advance_stage_after_missions(v_uid, v_ex.stage_id);
  end if;

  return jsonb_build_object('correct', true, 'review', false, 'explanation', v_explanation, 'events', v_events || private.check_achievements(v_uid));
end $$;

-- -----------------------------------------------------------------------------
-- Modo Prova
-- -----------------------------------------------------------------------------
/** Correct answers needed out of p_total questions. */
create or replace function private.exam_needed(p_total int)
returns int language sql stable set search_path = '' as $$
  select least(p_total, greatest(1, ceil(p_total * coalesce(nullif(private.cfg('exam_pass_percent'), 0), 80) / 100.0)::int));
$$;

/** Opens (or resumes) an attempt: the drawn questions, in the order they are shown. */
create or replace function public.start_exam(p_stage text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_status text;
  v_ids text[];
  v_size int;
begin
  perform private.lock_player(v_uid);
  select status into v_status from public.user_stage_progress where user_id = v_uid and stage_id = p_stage;
  if v_status is null or v_status = 'available' then
    raise exception 'O Modo Prova abre depois de completar as missões obrigatórias da fase' using errcode = 'P0001';
  end if;

  select d.question_ids into v_ids from public.exam_draws d where d.user_id = v_uid and d.stage_id = p_stage;
  -- A draw survives a reload, but not a content change that archived one of its questions.
  if v_ids is not null and exists (
    select 1 from unnest(v_ids) i(id)
    where not exists (select 1 from public.exam_questions q where q.id = i.id and q.stage_id = p_stage and q.archived_at is null)) then
    v_ids := null;
  end if;

  if v_ids is null then
    v_size := coalesce(nullif(private.cfg('exam_questions_per_attempt'), 0), 5);
    select array_agg(id) into v_ids from (
      select q.id from public.exam_questions q
      where q.stage_id = p_stage and q.archived_at is null
      order by random() limit v_size) pick;
    if v_ids is null then raise exception 'Esta fase não possui prova'; end if;
    insert into public.exam_draws (user_id, stage_id, question_ids) values (v_uid, p_stage, v_ids)
    on conflict (user_id, stage_id) do update set question_ids = excluded.question_ids, created_at = now();
  end if;

  return jsonb_build_object(
    'question_ids', to_jsonb(v_ids),
    'total', cardinality(v_ids),
    'pass_score', private.exam_needed(cardinality(v_ids)));
end $$;

/**
 * Grades the current draw. p_answers is indexed by the question's position in
 * the stage (1-based option per question, null when unanswered). A client that
 * never called start_exam is graded on every active question.
 */
create or replace function public.submit_exam(p_stage text, p_answers int[])
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_status text;
  v_stage public.campaign_stages;
  v_draw text[];
  v_results jsonb;
  v_score int;
  v_total int;
  v_needed int;
  v_passed boolean;
  v_review text[];
  v_events jsonb := '[]';
  v_gain jsonb := '[]';
  v_boss public.bosses;
begin
  perform private.lock_player(v_uid);
  select * into v_stage from public.campaign_stages where id = p_stage;
  if not found then raise exception 'Fase não encontrada'; end if;

  select status into v_status from public.user_stage_progress
  where user_id = v_uid and stage_id = p_stage for update;
  if v_status is null or v_status = 'available' then
    raise exception 'O Modo Prova abre depois de completar as missões obrigatórias da fase';
  end if;
  if exists (
    select 1 from public.exam_attempts where user_id = v_uid and stage_id = p_stage and not passed
      and created_at > now() - make_interval(secs => private.cfg('exam_retry_cooldown_seconds'))) then
    raise exception 'Revise as habilidades indicadas antes de tentar de novo: a próxima tentativa abre em % minutos.',
      ceil(private.cfg('exam_retry_cooldown_seconds') / 60.0) using errcode = 'P0001';
  end if;

  delete from public.exam_draws where user_id = v_uid and stage_id = p_stage
  returning question_ids into v_draw;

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
  where q.stage_id = p_stage and q.archived_at is null
    and (v_draw is null or q.id = any (v_draw));

  if v_total = 0 then raise exception 'Esta fase não possui prova'; end if;
  v_needed := private.exam_needed(v_total);
  v_passed := v_score >= v_needed;

  insert into public.exam_attempts (user_id, stage_id, score, total, passed, review_skills, question_ids)
  values (v_uid, p_stage, v_score, v_total, v_passed, coalesce(v_review, '{}'),
          (select array_agg(q.id order by q.position) from public.exam_questions q
           where q.stage_id = p_stage and q.archived_at is null and (v_draw is null or q.id = any (v_draw))));

  if v_passed and v_status = 'exam' then
    v_gain := private.grant(v_uid, private.cfg('xp_exam_pass'), private.cfg('coins_exam_pass'),
      'Modo Prova: ' || v_stage.name, 'exam', p_stage);
    v_events := v_events || v_gain;
    update public.user_stage_progress set exam_passed_at = now()
    where user_id = v_uid and stage_id = p_stage;

    select * into v_boss from public.bosses where stage_id = p_stage and requires_boss_id is null and archived_at is null;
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
    'pass_score', v_needed,
    'results', v_results, 'review_skills', coalesce(to_jsonb(v_review), '[]'::jsonb),
    'events', v_events || private.check_achievements(v_uid));
end $$;

-- -----------------------------------------------------------------------------
-- Practice tools only offer active content.
-- -----------------------------------------------------------------------------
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
    where s.campaign_id = p_campaign and e.kind <> 'deliverable' and e.archived_at is null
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

create or replace function private.daily_exercise(p_day date)
returns text language sql stable set search_path = '' as $$
  select e.id
  from public.exercises e
  join public.missions m on m.id = e.mission_id
  join public.campaign_stages s on s.id = m.stage_id
  join public.campaigns c on c.id = s.campaign_id
  where s.is_published and c.is_published
    and e.archived_at is null and m.archived_at is null
    and e.kind in ('sql', 'python', 'choice', 'answer')
    and e.difficulty in ('medium', 'hard')
  order by md5(p_day::text || ':' || e.id)
  limit 1;
$$;

create or replace function public.get_review_queue(p_limit int default 20)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_today date := private.today(v_uid);
begin
  -- Cards of archived exercises stay in the table (history) but leave the queue.
  return jsonb_build_object(
    'today', v_today,
    'due', (select count(*) from public.user_reviews r join public.exercises e on e.id = r.exercise_id and e.archived_at is null
            where r.user_id = v_uid and r.due_on <= v_today),
    'total', (select count(*) from public.user_reviews r join public.exercises e on e.id = r.exercise_id and e.archived_at is null
              where r.user_id = v_uid),
    'next_due_on', (select min(r.due_on) from public.user_reviews r join public.exercises e on e.id = r.exercise_id and e.archived_at is null
                    where r.user_id = v_uid and r.due_on > v_today),
    'boxes', (select coalesce(jsonb_object_agg(box, n), '{}') from (
               select r.box, count(*) as n from public.user_reviews r
               join public.exercises e on e.id = r.exercise_id and e.archived_at is null
               where r.user_id = v_uid group by r.box) b),
    'rewarded_today', (select count(*) from public.xp_transactions
                       where user_id = v_uid and source_type = 'review'
                         and (created_at at time zone coalesce((select timezone from public.profiles where id = v_uid), 'UTC'))::date = v_today),
    'cards', (select coalesce(jsonb_agg(c order by c.box, c.due_on, c.exercise_id), '[]') from (
               select r.exercise_id, r.box, r.due_on, r.reviews, r.lapses
               from public.user_reviews r
               join public.exercises e on e.id = r.exercise_id and e.archived_at is null
               where r.user_id = v_uid and r.due_on <= v_today
               order by r.box, r.due_on, r.exercise_id
               limit greatest(1, least(coalesce(p_limit, 20), 100))) c));
end $$;

-- Bosses: archived objectives no longer count (their keys are gone with them).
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
  if not found or v_boss.archived_at is not null then raise exception 'Boss não encontrado'; end if;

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
  v_quiz := exists (select 1 from public.boss_objectives where boss_id = p_boss and mode in ('choice', 'answer') and archived_at is null);
  if v_quiz then
    if coalesce(cardinality(p_fingerprints), 0) > (select count(*) from public.boss_objectives where boss_id = p_boss and archived_at is null) then
      raise exception 'Envie uma resposta por pergunta' using errcode = 'P0001';
    end if;
    if exists (
      select 1 from public.boss_objectives o
      cross join lateral generate_series(1, greatest(jsonb_array_length(coalesce(o.options, '[]')), 1)) i
      where o.boss_id = p_boss and o.mode = 'choice' and o.archived_at is null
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
  where o.boss_id = p_boss and o.archived_at is null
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
    where o.boss_id = p_boss and o.archived_at is null and not o.id = any(v_state.solved_objectives)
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
-- Missions 4 and 5 of the initial stages are bonus missions (same ids, same
-- progress). The seed keeps this in sync; set here so the migration works alone.
-- -----------------------------------------------------------------------------
update public.campaign_stages set tier = case
    when id in ('sql-select', 'sql-filters', 'sql-order-by', 'sql-group-by',
                'py-basics', 'py-dataframes', 'py-filters', 'py-sorting',
                'pbi-model', 'pbi-power-query', 'pbi-dax-basics') then 'inicial'
    when id in ('sql-join', 'sql-case', 'sql-dates', 'sql-subqueries', 'sql-cte',
                'py-groupby', 'py-cleaning', 'py-merge', 'py-dates',
                'pbi-calculate', 'pbi-time', 'pbi-visuals') then 'intermediario'
    when id in ('sql-window-functions', 'sql-business', 'sql-final-boss',
                'py-reshape', 'py-final', 'pbi-storytelling', 'pbi-final') then 'avancado'
  end
where tier is null;

update public.missions m set is_optional = true
from public.campaign_stages s
where s.id = m.stage_id and s.tier = 'inicial' and m.position in (4, 5) and not m.is_optional;

select private.reconcile_stage_progress();

-- -----------------------------------------------------------------------------
-- Privileges
-- -----------------------------------------------------------------------------
revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function
  public.submit_exercise(text, text, text),
  public.start_exam(text),
  public.submit_exam(text, int[]),
  public.submit_boss_attempt(text, text, text[]),
  public.start_mock_test(text, int, int),
  public.get_review_queue(int)
to authenticated;
