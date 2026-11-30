-- =============================================================================
-- DATA QUEST - Modo Pesadelo
-- Optional, harder rematch of a boss. It opens after the regular boss of the
-- same stage is defeated and never gates campaign progression.
-- Safe to re-run.
-- =============================================================================

alter table public.bosses add column if not exists requires_boss_id text references public.bosses on delete cascade;
create index if not exists bosses_requires_boss_id_idx on public.bosses (requires_boss_id);

-- A stage now holds its regular boss and, optionally, one Nightmare rematch.
alter table public.bosses drop constraint if exists bosses_stage_id_key;
create unique index if not exists bosses_one_regular_per_stage on public.bosses (stage_id) where requires_boss_id is null;
create unique index if not exists bosses_one_nightmare_per_stage on public.bosses (stage_id) where requires_boss_id is not null;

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
  if v_boss.requires_boss_id is not null and not exists (
    select 1 from public.user_bosses
    where user_id = v_uid and boss_id = v_boss.requires_boss_id and defeated_at is not null) then
    raise exception 'O Modo Pesadelo abre depois que você derrota o boss normal desta fase.';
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
    -- Only the regular boss closes the stage; a nightmare is an optional rematch.
    if v_boss.requires_boss_id is null then
      v_events := v_events || private.complete_stage(v_uid, v_boss.stage_id);
    end if;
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

-- Passing the exam unlocks the regular boss, never the Nightmare.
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

revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function public.submit_boss_attempt(text, text, text[]) to authenticated;
grant execute on function public.submit_exam(text, int[]) to authenticated;
