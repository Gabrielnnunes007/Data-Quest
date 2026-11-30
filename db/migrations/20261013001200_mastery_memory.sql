-- =============================================================================
-- DataQuest · Migration 0012 · Mastery, review by skill, Memory bosses and the
-- Adventure center (Etapa 6; Especificação Mestra §8, §9 and §15)
--
--  * Mastery states per stage: em andamento, concluído, em consolidação,
--    dominado (or "dados insuficientes" under 5 answers), computed from the
--    answers, the hints used and the Grimório, never stored.
--  * Skills: accuracy per skill tag (migration 0010) for the weakness map.
--  * Grimório by skill: a due card may be answered with another exercise of
--    the same main skill (submit_review_as), so review is not memorising one
--    card. A card whose exercise needed hint 3 or 3+ misses climbs one box
--    slower.
--  * Memory bosses: an optional daily encounter (3 exercises from weak
--    completed stages, 100 HP) and a Memory Gate at the first stage of the
--    intermediate and advanced tiers of each territory (4 exercises of the
--    previous tier the player has not solved yet when possible). Unlimited
--    attempts, hints allowed. The gate only applies to stages opened after
--    this migration and to players who have not started that stage.
--  * get_adventure_center: the facts the home screen uses to recommend the
--    next activity, with the reason.
--
-- Idempotent. Destroys nothing.
-- =============================================================================

insert into public.game_config (key, value, description) values
  ('memory_daily_xp', 60, 'XP do Chefe da Memória diário'),
  ('memory_daily_coins', 20, 'Moedas do Chefe da Memória diário'),
  ('memory_gate_xp', 100, 'XP de um Portão da Memória'),
  ('memory_gate_coins', 40, 'Moedas de um Portão da Memória'),
  ('memory_overdue_days', 3, 'Dias de atraso de um card que chamam o Chefe da Memória'),
  ('expedition_quick_minutes', 10, 'Duração da Expedição rápida'),
  ('expedition_standard_minutes', 25, 'Duração da Expedição padrão'),
  ('expedition_deep_minutes', 45, 'Duração da Expedição profunda')
on conflict (key) do nothing;

-- When a rule started: stages opened before it are never gated.
create table if not exists private.feature_since (
  key text primary key,
  since timestamptz not null
);
insert into private.feature_since (key, since) values ('memory_gates', now()) on conflict (key) do nothing;

-- -----------------------------------------------------------------------------
-- Mastery of one stage for one player.
-- -----------------------------------------------------------------------------
create or replace function private.stage_mastery(p_user uuid, p_stage text)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  v_status text;
  v_answers int;
  v_last10 numeric;
  v_solved int;
  v_hint3 int;
  v_review_miss boolean;
  v_spaced int;
  v_state text;
begin
  select status into v_status from public.user_stage_progress where user_id = p_user and stage_id = p_stage;
  if v_status is null then return null; end if;

  with answers as (
    select a.exercise_id, a.correct, a.created_at, a.is_review
    from public.mission_attempts a
    join public.missions m on m.id = a.mission_id
    join public.exercises e on e.id = a.exercise_id
    where a.user_id = p_user and m.stage_id = p_stage and e.kind <> 'deliverable'
  )
  select count(*),
         (select avg(case when x.correct then 1.0 else 0 end) from (select correct from answers order by created_at desc limit 10) x),
         count(distinct exercise_id) filter (where correct),
         bool_or(is_review and not correct and created_at > now() - interval '14 days')
  into v_answers, v_last10, v_solved, v_review_miss
  from answers;

  v_hint3 := (select count(distinct h.exercise_id) from public.hint_uses h
              join public.exercises e on e.id = h.exercise_id join public.missions m on m.id = e.mission_id
              where h.user_id = p_user and m.stage_id = p_stage and h.level = 3);

  -- Spaced success: a correct answer 7+ days after the first one, on an exercise solved without hint 3.
  v_spaced := (
    select count(*) from (
      select a.exercise_id
      from public.mission_attempts a join public.missions m on m.id = a.mission_id
      where a.user_id = p_user and m.stage_id = p_stage and a.correct
        and not exists (select 1 from public.hint_uses h where h.user_id = p_user and h.exercise_id = a.exercise_id and h.level = 3)
      group by a.exercise_id
      having max(a.created_at) >= min(a.created_at) + interval '7 days') s);

  if v_status <> 'completed' then
    v_state := 'em_andamento';
  elsif v_answers < 5 then
    v_state := 'dados_insuficientes';
  elsif v_spaced >= 3 and not coalesce(v_review_miss, false) and coalesce(v_last10, 0) >= 0.8 then
    v_state := 'dominado';
  elsif coalesce(v_last10, 1) < 0.8 or v_hint3 > 0.2 * greatest(v_solved, 1) or coalesce(v_review_miss, false) then
    v_state := 'em_consolidacao';
  else
    v_state := 'concluido';
  end if;

  return jsonb_build_object(
    'stage_id', p_stage, 'state', v_state, 'answers', v_answers,
    'accuracy_last10', case when v_answers >= 5 then round(100 * v_last10) end,
    'hint3_exercises', v_hint3, 'solved', v_solved, 'spaced_successes', v_spaced,
    'review_miss_14d', coalesce(v_review_miss, false));
end $$;

create or replace function public.get_mastery()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  return jsonb_build_object(
    'stages', (select coalesce(jsonb_agg(private.stage_mastery(v_uid, p.stage_id) order by c.sort_order, s.position), '[]')
               from public.user_stage_progress p
               join public.campaign_stages s on s.id = p.stage_id
               join public.campaigns c on c.id = s.campaign_id
               where p.user_id = v_uid),
    'skills', (select coalesce(jsonb_agg(k order by k.accuracy, k.answers desc), '[]') from (
                 select t.skill, count(*) as answers, count(*) filter (where a.correct) as correct,
                        round(100.0 * count(*) filter (where a.correct) / count(*)) as accuracy,
                        max(a.created_at) filter (where not a.correct) as last_miss_at
                 from public.mission_attempts a
                 join public.exercises e on e.id = a.exercise_id
                 cross join unnest(e.skill_tags) t(skill)
                 where a.user_id = v_uid and e.kind <> 'deliverable'
                 group by t.skill) k));
end $$;

-- -----------------------------------------------------------------------------
-- Grimório by skill
-- -----------------------------------------------------------------------------
-- The player struggled with an exercise: hint 3, or 3+ wrong answers outside review.
create or replace function private.struggled(p_user uuid, p_exercise text)
returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.hint_uses where user_id = p_user and exercise_id = p_exercise and level = 3)
      or (select count(*) from public.mission_attempts where user_id = p_user and exercise_id = p_exercise and not correct and not is_review) >= 3;
$$;

-- Another exercise that trains the card's main skill, from what the player
-- already solved or from a completed stage. Stable for a day per card.
create or replace function private.review_variant(p_user uuid, p_card text, p_day date)
returns text language sql stable set search_path = '' as $$
  select v.id
  from public.exercises e
  join public.exercises v on v.skill_tags[1] = e.skill_tags[1] and v.id <> e.id
  join public.missions m on m.id = v.mission_id
  where e.id = p_card and cardinality(e.skill_tags) > 0
    and v.archived_at is null and m.archived_at is null and v.kind <> 'deliverable'
    and (exists (select 1 from public.mission_attempts a where a.user_id = p_user and a.exercise_id = v.id and a.correct)
         or exists (select 1 from public.user_stage_progress p where p.user_id = p_user and p.stage_id = m.stage_id and p.status = 'completed'))
  order by md5(p_user::text || p_card || p_day::text || v.id)
  limit 1;
$$;

create or replace function public.get_review_queue(p_limit int default 20)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_today date := private.today(v_uid);
begin
  return jsonb_build_object(
    'today', v_today,
    'due', (select count(*) from public.user_reviews r join public.exercises e on e.id = r.exercise_id and e.archived_at is null
            where r.user_id = v_uid and r.due_on <= v_today),
    'overdue', (select count(*) from public.user_reviews r join public.exercises e on e.id = r.exercise_id and e.archived_at is null
                where r.user_id = v_uid and r.due_on < v_today - 2),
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
               select r.exercise_id, r.box, r.due_on, r.reviews, r.lapses, e.skill_tags,
                      private.review_variant(v_uid, r.exercise_id, v_today) as variant_id
               from public.user_reviews r
               join public.exercises e on e.id = r.exercise_id and e.archived_at is null
               where r.user_id = v_uid and r.due_on <= v_today
               order by r.box, r.due_on, r.exercise_id
               limit greatest(1, least(coalesce(p_limit, 20), 100))) c));
end $$;

-- Answers a due card with its own exercise or with its variant of the day.
create or replace function public.submit_review_as(p_card text, p_exercise text, p_fingerprint text, p_query text)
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
  perform private.lock_player(v_uid);
  select * into v_card from public.user_reviews where user_id = v_uid and exercise_id = p_card for update;
  if not found then raise exception 'Este exercício ainda não está no seu Grimório'; end if;
  if v_card.due_on > v_today then
    raise exception 'Este card só volta para revisão em %', to_char(v_card.due_on, 'DD/MM');
  end if;
  if p_exercise <> p_card and p_exercise is distinct from private.review_variant(v_uid, p_card, v_today) then
    raise exception 'Este exercício não é a variação de hoje deste card' using errcode = 'P0001';
  end if;

  select e.id, e.mission_id, m.title as mission_title, m.stage_id, s.name as stage_name
  into v_ex
  from public.exercises e
  join public.missions m on m.id = e.mission_id
  join public.campaign_stages s on s.id = m.stage_id
  where e.id = p_exercise and e.archived_at is null;
  if not found then raise exception 'Exercício não encontrado'; end if;

  v_correct := exists (select 1 from private.exercise_keys where exercise_id = p_exercise and fingerprint = p_fingerprint);

  insert into public.mission_attempts (user_id, exercise_id, mission_id, query, correct, is_review)
  values (v_uid, p_exercise, v_ex.mission_id, left(coalesce(p_query, ''), 20000), v_correct, true);

  if v_correct then
    -- A card the player struggled with climbs one box slower.
    v_box := least(v_card.box + case when private.struggled(v_uid, p_card) and v_card.box >= 2 then 0 else 1 end, 5);
  else
    v_box := 1;
  end if;
  v_due := v_today + private.review_interval(v_box);

  update public.user_reviews
  set box = v_box, due_on = v_due, reviews = reviews + 1,
      lapses = lapses + case when v_correct then 0 else 1 end, last_reviewed_at = now()
  where user_id = v_uid and exercise_id = p_card;

  if v_correct then
    select count(*) into v_rewarded from public.xp_transactions
    where user_id = v_uid and source_type = 'review'
      and (created_at at time zone coalesce((select timezone from public.profiles where id = v_uid), 'UTC'))::date = v_today;
    if v_rewarded < private.cfg('review_daily_rewarded') then
      v_gain := private.grant(v_uid, private.cfg('xp_review'), private.cfg('coins_review'), 'Grimório: ' || v_ex.mission_title, 'review', p_card);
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

-- The original entry point keeps working and gets the same box rule.
create or replace function public.submit_review(p_exercise text, p_fingerprint text, p_query text)
returns jsonb language sql security definer set search_path = '' as $$
  select public.submit_review_as(p_exercise, p_exercise, p_fingerprint, p_query);
$$;

-- -----------------------------------------------------------------------------
-- Memory bosses
-- -----------------------------------------------------------------------------
create table if not exists public.memory_battles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  kind text not null check (kind in ('daily', 'gate')),
  battle_day date not null,
  gate_stage_id text references public.campaign_stages on delete restrict,
  exercise_ids text[] not null,
  solved_ids text[] not null default '{}',
  attempts int not null default 0,
  hp int not null default 100,
  created_at timestamptz not null default now(),
  defeated_at timestamptz
);
create unique index if not exists memory_battles_daily on public.memory_battles (user_id, battle_day) where kind = 'daily';
create unique index if not exists memory_battles_gate on public.memory_battles (user_id, gate_stage_id) where kind = 'gate';

alter table public.memory_battles enable row level security;
revoke all on public.memory_battles from anonymous, authenticated;
grant select on public.memory_battles to authenticated;
drop policy if exists "owner can read" on public.memory_battles;
create policy "owner can read" on public.memory_battles for select to authenticated using (user_id = (select app.uid()));

-- First stage of the intermediate and of the advanced tier of each territory.
create or replace function private.gate_stages()
returns table (stage_id text, campaign_id text, tier text, previous_tier text)
language sql stable set search_path = '' as $$
  select distinct on (s.campaign_id, s.tier) s.id, s.campaign_id, s.tier,
         case s.tier when 'intermediario' then 'inicial' else 'intermediario' end
  from public.campaign_stages s
  where s.is_published and s.tier in ('intermediario', 'avancado')
  order by s.campaign_id, s.tier, s.position;
$$;

-- The gate stands in front of this stage for this player.
create or replace function private.gate_required(p_user uuid, p_stage text)
returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from private.gate_stages() g where g.stage_id = p_stage)
     and exists (select 1 from public.user_stage_progress p where p.user_id = p_user and p.stage_id = p_stage
                 and p.unlocked_at >= (select since from private.feature_since where key = 'memory_gates'))
     and not exists (select 1 from public.mission_attempts a join public.missions m on m.id = a.mission_id
                     where a.user_id = p_user and m.stage_id = p_stage and not a.is_review)
     and not exists (select 1 from public.memory_battles b where b.user_id = p_user and b.kind = 'gate'
                     and b.gate_stage_id = p_stage and b.defeated_at is not null);
$$;

-- Missions of a gated stage wait for the gate.
create or replace function private.enforce_memory_gate() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not new.is_review and private.gate_required(new.user_id, (select stage_id from public.missions where id = new.mission_id)) then
    raise exception 'Vença o Portão da Memória desta fase antes das missões' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists memory_gate on public.mission_attempts;
create trigger memory_gate before insert on public.mission_attempts
  for each row execute function private.enforce_memory_gate();

-- The daily encounter shows up when something is slipping.
create or replace function private.memory_daily_reason(p_user uuid)
returns text language sql stable set search_path = '' as $$
  select case
    when exists (select 1 from public.user_stage_progress p where p.user_id = p_user and p.status = 'completed'
                 and private.stage_mastery(p_user, p.stage_id)->>'state' = 'em_consolidacao')
      then 'Uma fase concluída está em consolidação'
    when exists (select 1 from public.user_reviews r join public.exercises e on e.id = r.exercise_id and e.archived_at is null
                 where r.user_id = p_user and r.due_on < private.today(p_user) - private.cfg('memory_overdue_days'))
      then 'Há cards do Grimório atrasados há mais de ' || private.cfg('memory_overdue_days') || ' dias'
  end;
$$;

create or replace function private.memory_battle_json(b public.memory_battles)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', b.id, 'kind', b.kind, 'battle_day', b.battle_day, 'gate_stage_id', b.gate_stage_id,
    'exercise_ids', b.exercise_ids, 'solved_ids', b.solved_ids, 'attempts', b.attempts, 'hp', b.hp,
    'defeated_at', b.defeated_at);
$$;

-- Opens (or returns) today's optional Memory boss: 3 exercises the player
-- already solved, from completed stages, weakest stages first.
create or replace function public.start_memory_battle()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_today date := private.today(v_uid);
  v_battle public.memory_battles;
  v_ids text[];
begin
  perform private.lock_player(v_uid);
  select * into v_battle from public.memory_battles where user_id = v_uid and kind = 'daily' and battle_day = v_today;
  if found then return private.memory_battle_json(v_battle); end if;
  if private.memory_daily_reason(v_uid) is null then
    raise exception 'Nenhum Chefe da Memória hoje: seu Grimório está em dia' using errcode = 'P0001';
  end if;

  with stages as (
    select p.stage_id, private.stage_mastery(v_uid, p.stage_id) as m
    from public.user_stage_progress p where p.user_id = v_uid and p.status = 'completed'
  ), pool as (
    select distinct on (m.stage_id) e.id, m.stage_id,
           (st.m->>'state' = 'em_consolidacao') as weak, coalesce((st.m->>'accuracy_last10')::int, 100) as acc
    from public.mission_attempts a
    join public.exercises e on e.id = a.exercise_id and e.archived_at is null and e.kind <> 'deliverable'
    join public.missions m on m.id = e.mission_id and m.archived_at is null
    join stages st on st.stage_id = m.stage_id
    where a.user_id = v_uid and a.correct
    order by m.stage_id, md5(v_uid::text || v_today::text || e.id)
  )
  select array_agg(id) into v_ids from (
    select id from pool order by weak desc, acc, md5(v_today::text || id) limit 3) x;
  if coalesce(cardinality(v_ids), 0) < 3 then
    raise exception 'Conclua mais fases para enfrentar o Chefe da Memória' using errcode = 'P0001';
  end if;

  insert into public.memory_battles (user_id, kind, battle_day, exercise_ids)
  values (v_uid, 'daily', v_today, v_ids) returning * into v_battle;
  return private.memory_battle_json(v_battle);
end $$;

-- Opens (or returns) the Memory Gate of a gated stage: 4 exercises of the
-- previous tier of that territory, unsolved ones first.
create or replace function public.start_memory_gate(p_stage text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_gate record;
  v_battle public.memory_battles;
  v_ids text[];
begin
  perform private.lock_player(v_uid);
  select * into v_gate from private.gate_stages() where stage_id = p_stage;
  if not found then raise exception 'Esta fase não tem Portão da Memória' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.user_stage_progress where user_id = v_uid and stage_id = p_stage) then
    raise exception 'Esta fase ainda está bloqueada' using errcode = 'P0001';
  end if;
  select * into v_battle from public.memory_battles where user_id = v_uid and kind = 'gate' and gate_stage_id = p_stage;
  if found then return private.memory_battle_json(v_battle); end if;

  with pool as (
    select distinct on (m.stage_id) e.id, m.stage_id,
           exists (select 1 from public.mission_attempts a where a.user_id = v_uid and a.exercise_id = e.id and a.correct) as solved
    from public.campaign_stages s
    join public.missions m on m.stage_id = s.id and m.archived_at is null
    join public.exercises e on e.mission_id = m.id and e.archived_at is null and e.kind <> 'deliverable'
    where s.campaign_id = v_gate.campaign_id and s.tier = v_gate.previous_tier and s.is_published
    order by m.stage_id,
             exists (select 1 from public.mission_attempts a where a.user_id = v_uid and a.exercise_id = e.id and a.correct),
             md5(v_uid::text || p_stage || e.id)
  )
  select array_agg(id) into v_ids from (select id from pool order by solved, md5(p_stage || id) limit 4) x;
  if coalesce(cardinality(v_ids), 0) = 0 then raise exception 'Portão sem desafios' using errcode = 'P0001'; end if;

  insert into public.memory_battles (user_id, kind, battle_day, gate_stage_id, exercise_ids)
  values (v_uid, 'gate', private.today(v_uid), p_stage, v_ids) returning * into v_battle;
  return private.memory_battle_json(v_battle);
end $$;

-- One answer to a Memory battle. Unlimited attempts; a right answer deals
-- its share of 100 HP; the last one wins the battle and pays once.
create or replace function public.submit_memory_answer(p_battle uuid, p_exercise text, p_fingerprint text, p_query text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_battle public.memory_battles;
  v_ex record;
  v_correct boolean;
  v_events jsonb := '[]';
  v_gain jsonb := '[]';
  v_label text;
begin
  perform private.lock_player(v_uid);
  select * into v_battle from public.memory_battles where id = p_battle and user_id = v_uid for update;
  if not found then raise exception 'Batalha não encontrada'; end if;
  if not (p_exercise = any (v_battle.exercise_ids)) then raise exception 'Este desafio não faz parte da batalha'; end if;
  if v_battle.defeated_at is not null or p_exercise = any (v_battle.solved_ids) then
    raise exception 'Este desafio já foi vencido' using errcode = 'P0001';
  end if;

  select e.id, e.mission_id, m.stage_id, s.name as stage_name into v_ex
  from public.exercises e join public.missions m on m.id = e.mission_id join public.campaign_stages s on s.id = m.stage_id
  where e.id = p_exercise;

  v_correct := exists (select 1 from private.exercise_keys where exercise_id = p_exercise and fingerprint = p_fingerprint);
  -- Recorded as review: it feeds mastery and the Grimório without touching mission progress.
  insert into public.mission_attempts (user_id, exercise_id, mission_id, query, correct, is_review)
  values (v_uid, p_exercise, v_ex.mission_id, left(coalesce(p_query, ''), 20000), v_correct, true);

  update public.memory_battles
  set attempts = attempts + 1,
      solved_ids = case when v_correct then solved_ids || p_exercise else solved_ids end,
      hp = case when v_correct then greatest(0, 100 - (100 * (cardinality(solved_ids) + 1)) / cardinality(exercise_ids)) else hp end
  where id = p_battle returning * into v_battle;

  if v_correct then
    v_events := v_events || jsonb_build_object('type', 'memory_hit', 'hp', v_battle.hp) || private.register_activity(v_uid, 0, 1);
    if cardinality(v_battle.solved_ids) >= cardinality(v_battle.exercise_ids) then
      update public.memory_battles set defeated_at = now(), hp = 0 where id = p_battle returning * into v_battle;
      v_label := case v_battle.kind when 'gate' then 'Portão da Memória vencido' else 'Chefe da Memória derrotado' end;
      v_gain := private.grant(v_uid,
        private.cfg(case v_battle.kind when 'gate' then 'memory_gate_xp' else 'memory_daily_xp' end),
        private.cfg(case v_battle.kind when 'gate' then 'memory_gate_coins' else 'memory_daily_coins' end),
        v_label, 'memory', p_battle::text);
      v_events := v_events || jsonb_build_object('type', 'memory_defeated', 'kind', v_battle.kind, 'stage_id', v_battle.gate_stage_id) || v_gain;
      perform private.log_activity(v_uid, 'memory', v_label, private.stage_subject(v_ex.stage_id), v_ex.stage_name,
        p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain));
    end if;
  end if;

  return jsonb_build_object(
    'correct', v_correct, 'battle', private.memory_battle_json(v_battle),
    'explanation', case when v_correct then (select body from private.exercise_explanations where exercise_id = p_exercise) end,
    'events', v_events || private.check_achievements(v_uid));
end $$;

-- Hints and the commented solution are allowed inside a Memory battle.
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
        or exists (select 1 from public.memory_battles b where b.user_id = p_user and p_exercise = any (b.exercise_ids))
      )
  );
$$;

-- What the home screen needs to recommend the next activity.
create or replace function public.get_adventure_center()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_today date := private.today(v_uid);
begin
  return jsonb_build_object(
    'today', v_today,
    'reviews_due', (select count(*) from public.user_reviews r join public.exercises e on e.id = r.exercise_id and e.archived_at is null
                    where r.user_id = v_uid and r.due_on <= v_today),
    'reviews_overdue', (select count(*) from public.user_reviews r join public.exercises e on e.id = r.exercise_id and e.archived_at is null
                        where r.user_id = v_uid and r.due_on < v_today - 2),
    'memory', jsonb_build_object(
      'reason', private.memory_daily_reason(v_uid),
      'today', (select private.memory_battle_json(b) from public.memory_battles b
                where b.user_id = v_uid and b.kind = 'daily' and b.battle_day = v_today)),
    'gates', (select coalesce(jsonb_agg(jsonb_build_object('stage_id', g.stage_id, 'tier', g.tier,
                'required', private.gate_required(v_uid, g.stage_id),
                'battle', (select private.memory_battle_json(b) from public.memory_battles b
                           where b.user_id = v_uid and b.kind = 'gate' and b.gate_stage_id = g.stage_id))), '[]')
              from private.gate_stages() g
              where exists (select 1 from public.user_stage_progress p where p.user_id = v_uid and p.stage_id = g.stage_id)),
    'consolidating', (select coalesce(jsonb_agg(p.stage_id order by p.completed_at), '[]')
                      from public.user_stage_progress p
                      where p.user_id = v_uid and p.status = 'completed'
                        and private.stage_mastery(v_uid, p.stage_id)->>'state' = 'em_consolidacao'),
    'expeditions', jsonb_build_object(
      'quick', private.cfg('expedition_quick_minutes'),
      'standard', private.cfg('expedition_standard_minutes'),
      'deep', private.cfg('expedition_deep_minutes')));
end $$;

-- -----------------------------------------------------------------------------
-- Privileges
-- -----------------------------------------------------------------------------
revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function
  public.get_mastery(),
  public.get_review_queue(int),
  public.submit_review(text, text, text),
  public.submit_review_as(text, text, text, text),
  public.start_memory_battle(),
  public.start_memory_gate(text),
  public.submit_memory_answer(uuid, text, text, text),
  public.get_adventure_center()
to authenticated;
