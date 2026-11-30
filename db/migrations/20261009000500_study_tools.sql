-- =============================================================================
-- DATA QUEST - Ferramentas de estudo
--   * Grimório de Revisão: revisão espaçada (Leitner, 5 caixas) dos
--     exercícios já resolvidos.
--   * Simulado de Teste Técnico: prova cronometrada, sem feedback até o fim.
--   * Mapa de Fraquezas: domínio por fase a partir de todo o histórico.
-- Safe to re-run.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Grimório de Revisão
-- -----------------------------------------------------------------------------
create table if not exists public.user_reviews (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  exercise_id text not null references public.exercises on delete cascade,
  box smallint not null default 1 check (box between 1 and 5),
  due_on date not null,
  reviews int not null default 0,
  lapses int not null default 0,
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, exercise_id)
);
create index if not exists user_reviews_due_idx on public.user_reviews (user_id, due_on);

alter table public.user_reviews enable row level security;
grant select on public.user_reviews to authenticated;
drop policy if exists "owner can read" on public.user_reviews;
create policy "owner can read" on public.user_reviews for select to authenticated using (user_id = (select app.uid()));

/** Days until the next review once a card lands in a box. */
create or replace function private.review_interval(p_box int)
returns int language sql immutable set search_path = '' as $$
  select case p_box when 1 then 1 when 2 then 3 when 3 then 7 when 4 then 14 else 30 end;
$$;

-- Every exercise enters the Grimório the first time it is solved.
create or replace function private.enroll_review() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.correct and not new.is_review
     and (select kind from public.exercises where id = new.exercise_id) <> 'deliverable' then
    insert into public.user_reviews (user_id, exercise_id, due_on)
    values (new.user_id, new.exercise_id, private.today(new.user_id) + 1)
    on conflict do nothing;
  end if;
  return new;
end $$;

drop trigger if exists enroll_review on public.mission_attempts;
create trigger enroll_review after insert on public.mission_attempts
  for each row execute function private.enroll_review();

-- Exercises solved before this migration: spread over the next 7 days.
insert into public.user_reviews (user_id, exercise_id, due_on)
select s.user_id, s.exercise_id,
       private.today(s.user_id) + 1 + ((row_number() over (partition by s.user_id order by s.solved_at, s.exercise_id))::int % 7)
from (
  select a.user_id, a.exercise_id, min(a.created_at) as solved_at
  from public.mission_attempts a
  join public.exercises e on e.id = a.exercise_id
  where a.correct and e.kind <> 'deliverable'
  group by a.user_id, a.exercise_id
) s
on conflict do nothing;

create or replace function public.get_review_queue(p_limit int default 20)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_today date := private.today(v_uid);
begin
  return jsonb_build_object(
    'today', v_today,
    'due', (select count(*) from public.user_reviews where user_id = v_uid and due_on <= v_today),
    'total', (select count(*) from public.user_reviews where user_id = v_uid),
    'next_due_on', (select min(due_on) from public.user_reviews where user_id = v_uid and due_on > v_today),
    'boxes', (select coalesce(jsonb_object_agg(box, n), '{}') from (
               select box, count(*) as n from public.user_reviews where user_id = v_uid group by box) b),
    'rewarded_today', (select count(*) from public.xp_transactions
                       where user_id = v_uid and source_type = 'review'
                         and (created_at at time zone coalesce((select timezone from public.profiles where id = v_uid), 'UTC'))::date = v_today),
    'cards', (select coalesce(jsonb_agg(c order by c.box, c.due_on, c.exercise_id), '[]') from (
               select r.exercise_id, r.box, r.due_on, r.reviews, r.lapses
               from public.user_reviews r
               where r.user_id = v_uid and r.due_on <= v_today
               order by r.box, r.due_on, r.exercise_id
               limit greatest(1, least(coalesce(p_limit, 20), 100))) c));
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
      || private.progress_recovery(v_uid, v_ex.stage_id)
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
-- Simulado de Teste Técnico
-- -----------------------------------------------------------------------------
create table if not exists public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  campaign_id text not null references public.campaigns on delete cascade,
  exercise_ids text[] not null,
  minutes int not null,
  started_at timestamptz not null default now(),
  deadline timestamptz not null,
  finished_at timestamptz,
  score int,
  total int not null,
  xp int not null default 0
);
create index if not exists mock_tests_user_idx on public.mock_tests (user_id, started_at desc);

alter table public.mock_tests enable row level security;
grant select on public.mock_tests to authenticated;
drop policy if exists "owner can read" on public.mock_tests;
create policy "owner can read" on public.mock_tests for select to authenticated using (user_id = (select app.uid()));

-- Private until the test ends: correctness must not leak mid-test.
create table if not exists private.mock_test_answers (
  test_id uuid not null references public.mock_tests on delete cascade,
  exercise_id text not null references public.exercises on delete cascade,
  answer text not null,
  correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (test_id, exercise_id)
);

create or replace function private.mock_test_view(p_test uuid)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', t.id, 'campaign_id', t.campaign_id, 'exercise_ids', to_jsonb(t.exercise_ids),
    'minutes', t.minutes, 'started_at', t.started_at, 'deadline', t.deadline, 'finished_at', t.finished_at,
    'score', t.score, 'total', t.total, 'xp', t.xp,
    'answered', (select coalesce(jsonb_agg(a.exercise_id), '[]') from private.mock_test_answers a where a.test_id = t.id),
    'results', case when t.finished_at is null then null else (
      select jsonb_agg(jsonb_build_object(
        'exercise_id', x.id,
        'answered', a.exercise_id is not null,
        'correct', coalesce(a.correct, false),
        'explanation', case when a.correct then (select body from private.exercise_explanations where exercise_id = x.id) end)
        order by x.pos)
      from unnest(t.exercise_ids) with ordinality x(id, pos)
      left join private.mock_test_answers a on a.test_id = t.id and a.exercise_id = x.id) end)
  from public.mock_tests t where t.id = p_test;
$$;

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

create or replace function public.get_mock_test(p_test uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  if not exists (select 1 from public.mock_tests where id = p_test and user_id = v_uid) then
    raise exception 'Simulado não encontrado';
  end if;
  return private.mock_test_view(p_test);
end $$;

create or replace function public.submit_mock_answer(p_test uuid, p_exercise text, p_fingerprint text, p_answer text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_test public.mock_tests;
begin
  select * into v_test from public.mock_tests where id = p_test and user_id = v_uid for update;
  if not found then raise exception 'Simulado não encontrado'; end if;
  if v_test.finished_at is not null then raise exception 'Este simulado já foi finalizado'; end if;
  -- A few seconds of tolerance for the request in flight when the clock hits zero.
  if now() > v_test.deadline + interval '10 seconds' then raise exception 'O tempo do simulado acabou'; end if;
  if not (p_exercise = any (v_test.exercise_ids)) then raise exception 'Este exercício não faz parte do simulado'; end if;

  insert into private.mock_test_answers (test_id, exercise_id, answer, correct)
  values (p_test, p_exercise, left(coalesce(p_answer, ''), 20000),
          exists (select 1 from private.exercise_keys where exercise_id = p_exercise and fingerprint = p_fingerprint))
  on conflict (test_id, exercise_id) do update
    set answer = excluded.answer, correct = excluded.correct, answered_at = now();

  return jsonb_build_object('saved', true,
    'answered', (select count(*) from private.mock_test_answers where test_id = p_test));
end $$;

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
  if v_rewarded < private.cfg('mock_daily_rewarded') and v_score > 0 then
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

-- -----------------------------------------------------------------------------
-- Mapa de Fraquezas: raw counts per reached stage; the app turns them into a score.
-- -----------------------------------------------------------------------------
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
          where b.user_id = v_uid and bo.stage_id = s.id and bo.requires_boss_id is null) as boss_attempts,
        (select count(*) from public.boss_attempts b join public.bosses bo on bo.id = b.boss_id
          where b.user_id = v_uid and bo.stage_id = s.id and bo.requires_boss_id is null and b.damage = 0) as boss_misses,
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
-- Achievements: two new conditions (correct reviews, passed mock tests)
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
    else false
  end;
end $$;

revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function
  public.get_review_queue(int),
  public.submit_review(text, text, text),
  public.start_mock_test(text, int, int),
  public.get_mock_test(uuid),
  public.submit_mock_answer(uuid, text, text, text),
  public.finish_mock_test(uuid),
  public.get_weakness_map()
to authenticated;
