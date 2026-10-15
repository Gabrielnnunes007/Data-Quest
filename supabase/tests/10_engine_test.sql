-- Game engine + RLS integration test. Run with scripts/test-db.sh.
-- Each block raises an exception on failure (ON_ERROR_STOP aborts the run).
\set ON_ERROR_STOP 1
\set A '00000000-0000-0000-0000-00000000000a'
\set B '00000000-0000-0000-0000-00000000000b'

create schema if not exists test;

-- The whole run happens in a few milliseconds: switch the anti-spam cooldowns
-- off here and test them on their own in section 10.
update public.game_config set value = 0 where key in ('boss_attempt_cooldown_seconds', 'exam_retry_cooldown_seconds');

-- Act as a player (the engine reads auth.uid() from the JWT claim).
create or replace function test.act_as(p_user uuid) returns void language sql as $$
  select set_config('request.jwt.claim.sub', p_user::text, false);
$$;

-- A Memory Gate (migration 0012) in front of the mission's stage counts as won.
create or replace function test.open_gate(p_stage text) returns void language plpgsql as $$
begin
  if to_regprocedure('private.gate_required(uuid, text)') is not null and private.gate_required(auth.uid(), p_stage) then
    insert into public.memory_battles (user_id, kind, battle_day, gate_stage_id, exercise_ids, hp, defeated_at)
    values (auth.uid(), 'gate', current_date, p_stage, '{}', 0, now()) on conflict do nothing;
  end if;
end $$;

create or replace function test.solve_mission(p_mission text) returns jsonb language plpgsql as $$
declare e record; r jsonb; ev jsonb := '[]';
begin
  perform test.open_gate((select stage_id from public.missions where id = p_mission));
  -- One accepted key per exercise; deliverables take written evidence instead.
  for e in select x.id, x.kind, x.answer_format,
                  (select k.fingerprint from private.exercise_keys k where k.exercise_id = x.id limit 1) as fingerprint
           from public.exercises x where x.mission_id = p_mission order by x.position loop
    if e.kind = 'deliverable' then
      r := public.submit_exercise(e.id, null,
        case when e.answer_format = 'url' then 'https://github.com/aventureiro/projeto' else 'Evidência escrita da entrega, com detalhes.' end);
    else
      r := public.submit_exercise(e.id, e.fingerprint, 'select 1');
    end if;
    if not (r->>'correct')::boolean then raise exception 'exercise % not accepted', e.id; end if;
    ev := ev || (r->'events');
  end loop;
  return ev;
end $$;

-- Draws an attempt and answers it: the first p_right drawn questions right, the
-- other drawn ones wrong. Indexed by question position, like the client sends.
create or replace function test.draw_answers(p_stage text, p_right int) returns int[] language plpgsql as $$
declare v_ids text[]; v_answers int[] := '{}'; q record; n int := 0;
begin
  v_ids := array(select jsonb_array_elements_text(public.start_exam(p_stage)->'question_ids'));
  for q in select x.id, x.position, x.options, a.correct_index from public.exam_questions x
           join private.exam_answers a on a.question_id = x.id
           where x.id = any (v_ids) order by x.position loop
    n := n + 1;
    v_answers[q.position] := case when n <= p_right then q.correct_index
                                  else q.correct_index % jsonb_array_length(q.options) + 1 end;
  end loop;
  return v_answers;
end $$;

create or replace function test.pass_exam(p_stage text) returns jsonb language plpgsql as $$
declare r jsonb;
begin
  r := public.submit_exam(p_stage, test.draw_answers(p_stage, 99));
  if not (r->>'passed')::boolean then raise exception 'exam % not passed: %', p_stage, r; end if;
  return r;
end $$;

-- Answers with exactly p_right correct (the first ones), the rest wrong.
create or replace function test.exam_answers(p_stage text, p_right int) returns int[] language sql as $$
  select array_agg(case when q.position <= p_right then a.correct_index
                        else (a.correct_index + 1) % jsonb_array_length(q.options) end order by q.position)
  from public.exam_questions q join private.exam_answers a on a.question_id = q.id where q.stage_id = p_stage
$$;

create or replace function test.defeat_boss(p_boss text) returns jsonb language plpgsql as $$
declare r jsonb;
begin
  r := public.submit_boss_attempt(p_boss, 'select ...',
    -- One accepted answer per objective, like the client sends.
    (select array_agg(fp) from (
       select distinct on (k.objective_id) k.fingerprint as fp from private.boss_objective_keys k
       join public.boss_objectives o on o.id = k.objective_id where o.boss_id = p_boss
       order by k.objective_id, k.fingerprint) one));
  if not (r->>'defeated')::boolean then raise exception 'boss % not defeated: %', p_boss, r; end if;
  return r;
end $$;

-- Missions, exam and (when the stage has one) the boss.
create or replace function test.clear_stage(p_stage text) returns void language plpgsql as $$
declare m record; v_boss text;
begin
  for m in select id from public.missions where stage_id = p_stage and archived_at is null order by position loop
    perform test.solve_mission(m.id);
  end loop;
  perform test.pass_exam(p_stage);
  select id into v_boss from public.bosses where stage_id = p_stage and requires_boss_id is null;
  if v_boss is not null then perform test.defeat_boss(v_boss); end if;
end $$;

create or replace function test.has_event(p_events jsonb, p_type text) returns boolean language sql as $$
  select exists (select 1 from jsonb_array_elements(p_events) e where e->>'type' = p_type);
$$;

-- ---------------------------------------------------------------------------
-- 1. Signup bootstraps the player
-- ---------------------------------------------------------------------------
insert into auth.users (id, email, raw_user_meta_data) values
  (:'A', 'gabriel@example.com', '{"display_name": "Gabriel"}'),
  (:'B', 'other@example.com', '{}');

do $$
begin
  assert (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000a') = 'Gabriel', 'display name';
  -- Territories are played in parallel: the first stage of every published campaign opens.
  assert (select count(*) from public.user_stage_progress where user_id = '00000000-0000-0000-0000-00000000000a')
       = (select count(*) from public.campaigns c where c.is_published
          and exists (select 1 from public.campaign_stages s where s.campaign_id = c.id and s.is_published)), 'one open stage per territory';
  assert (select count(*) from public.user_stage_progress where user_id = '00000000-0000-0000-0000-00000000000a') = 6, 'six territories open';
  assert exists (select 1 from public.user_stage_progress where user_id = '00000000-0000-0000-0000-00000000000a' and stage_id = 'sql-select'), 'first stage open';
  assert (select count(*) from public.rewards where user_id = '00000000-0000-0000-0000-00000000000a') = 5, 'default rewards';
  assert (select sum(quantity) from public.user_inventory where user_id = '00000000-0000-0000-0000-00000000000a') = 2, 'starter items';
  raise notice '✓ signup bootstrap';
end $$;

-- ---------------------------------------------------------------------------
-- 2. RLS / privileges as the "authenticated" role
-- ---------------------------------------------------------------------------
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', :'A', true);
do $$
begin
  assert (select count(*) from public.profiles) = 1, 'sees only own profile';
  assert (select count(*) from public.rewards) = 5, 'sees only own rewards';
  assert (select count(*) from public.exercises) > 200, 'content readable';
  begin
    update public.profiles set xp_total = 99999;
    raise exception 'xp update should fail';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.xp_transactions (user_id, amount, reason, source_type) values (auth.uid(), 1000, 'cheat', 'x');
    raise exception 'xp insert should fail';
  exception when insufficient_privilege then null;
  end;
  begin
    perform * from private.exercise_keys;
    raise exception 'private schema should be hidden';
  exception when insufficient_privilege then null;
  end;
  begin
    perform private.grant(auth.uid(), 1000, 1000, 'cheat', 'x');
    raise exception 'private function should be hidden';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.rewards (user_id, name, cost) values ('00000000-0000-0000-0000-00000000000b', 'x', 10);
    raise exception 'cannot insert reward for another user';
  exception when insufficient_privilege then null;
  end;
  update public.profiles set display_name = 'Gabriel N.';
  assert (select display_name from public.profiles) = 'Gabriel N.', 'cosmetic update allowed';
  raise notice '✓ RLS and privileges';
end $$;
commit;

begin;
set local role anon;
do $$
begin
  begin
    perform * from public.exercises;
    raise exception 'anon should not read content';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.log_study_session('sql', 'x', 30, 0, null, false);
    raise exception 'anon should not call RPC';
  exception when insufficient_privilege then null;
  end;
  raise notice '✓ anon locked out';
end $$;
commit;

-- ---------------------------------------------------------------------------
-- 3. Study session, daily minimum, streak
-- ---------------------------------------------------------------------------
select test.act_as(:'A');
do $$
declare r jsonb; p public.profiles;
begin
  r := public.log_study_session('sql', 'JOIN', 45, 0, 'estudei joins', false);
  assert test.has_event(r->'events', 'daily_minimum'), 'daily minimum event';
  assert test.has_event(r->'events', 'streak'), 'streak event';
  select * into p from public.profiles where id = auth.uid();
  assert p.xp_total = 30, format('45 min = 30 XP, got %s', p.xp_total);
  assert p.coins = 4 + 5, format('4 coins + 5 daily bonus, got %s', p.coins);
  assert (select current_streak from public.streaks where user_id = auth.uid()) = 1, 'streak 1';

  r := public.log_study_session('python', null, 10, 0, null, true);
  assert private.sum_xp(r->'events') = 5, 'minimum mode gives reduced XP';
  assert not test.has_event(r->'events', 'daily_minimum'), 'daily minimum only once per day';
  begin
    perform public.log_study_session('sql', null, 0, 0, null, false);
    raise exception 'empty session should fail';
  exception when raise_exception then
    if sqlerrm not like 'Registre%' then raise; end if;
  end;
  raise notice '✓ study session + daily minimum';
end $$;

-- Streak: recomputed from daily_goals; a grace day and a shield bridge a gap,
-- a late log gives the shield back, a long gap restarts and the best is kept.
create or replace function test.studied(p_user uuid, p_days int[]) returns void language sql as $$
  insert into public.daily_goals (user_id, goal_date, minutes_done, minimum_met)
  select p_user, private.today(p_user) - d, 30, true from unnest(p_days) d
  on conflict (user_id, goal_date) do update set minutes_done = 30, minimum_met = true;
$$;
create or replace function test.reset_days(p_user uuid) returns void language sql as $$
  delete from public.daily_goals where user_id = p_user;
  delete from public.streak_protections where user_id = p_user;
  update public.streaks set current_streak = 0, last_grace_date = null where user_id = p_user;
$$;

do $$
declare v_uid uuid := auth.uid(); r jsonb; today date := private.today(auth.uid()); v_best int;
begin
  -- 7 days in a row = 7.
  perform test.reset_days(v_uid);
  perform test.studied(v_uid, array[6, 5, 4, 3, 2, 1, 0]);
  assert (public.get_streak()->>'current')::int = 7, 'seven straight days';

  -- Studied 8..3 days ago, missed 2 and 1 days ago: today's study uses the
  -- grace day and the starter shield.
  perform test.reset_days(v_uid);
  perform test.studied(v_uid, array[8, 7, 6, 5, 4, 3]);
  r := private.record_day(v_uid, today, 20, 0);
  assert (select current_streak from public.streaks where user_id = v_uid) = 7, format('gap bridged: %s', r);
  assert exists (select 1 from jsonb_array_elements(r) e where e->>'status' = 'preserved' and (e->>'grace_used')::boolean
                 and (e->>'shields_used')::int = 1), 'grace + shield event';
  assert (select array_agg(kind order by protected_date) from public.streak_protections where user_id = v_uid) = '{grace,shield}', 'protections recorded';
  assert (select quantity from public.user_inventory where user_id = v_uid and item_id = 'streak-shield') = 0, 'shield consumed';
  assert not exists (select 1 from public.daily_goals where user_id = v_uid and goal_date in (today - 1, today - 2) and minimum_met),
    'a protected day is never a studied day';

  -- Logged late: yesterday was studied after all. The shield comes back.
  r := public.log_study_session('sql', 'atrasado', 20, 0, null, false, today - 1);
  assert (select quantity from public.user_inventory where user_id = v_uid and item_id = 'streak-shield') = 1, 'shield refunded';
  assert (select current_streak from public.streaks where user_id = v_uid) = 8, 'late log extends the streak';
  v_best := (select best_streak from public.streaks where user_id = v_uid);
  assert v_best >= 8, 'best streak';

  -- Not studied yet today, yesterday studied: still alive.
  perform test.reset_days(v_uid);
  perform test.studied(v_uid, array[3, 2, 1]);
  r := public.get_streak();
  assert (r->>'current')::int = 3 and not (r->>'at_risk')::boolean, 'alive until today ends';
  -- Missed yesterday: at risk while a grace day or shield can still save it.
  perform test.reset_days(v_uid);
  perform test.studied(v_uid, array[4, 3, 2]);
  r := public.get_streak();
  assert (r->>'current')::int = 3 and (r->>'at_risk')::boolean, format('at risk: %s', r);
  -- Long gap: lost, then a restart at 1; the best streak never goes down.
  perform test.reset_days(v_uid);
  perform test.studied(v_uid, array[10, 9, 8]);
  assert (public.get_streak()->>'current')::int = 0, 'lost after a long gap';
  r := private.record_day(v_uid, today, 20, 0);
  assert exists (select 1 from jsonb_array_elements(r) e where e->>'status' = 'restarted'), 'restart event';
  assert (select current_streak from public.streaks where user_id = v_uid) = 1, 'restart after long gap';
  assert (select best_streak from public.streaks where user_id = v_uid) = v_best, 'best streak kept';
  raise notice '✓ non-punitive streak';
end $$;

-- ---------------------------------------------------------------------------
-- 4. Missions are sequential and verified
-- ---------------------------------------------------------------------------
do $$
declare r jsonb;
begin
  r := public.submit_exercise('sql-select-m1-e1', 'wrong-hash', 'select 1');
  assert not (r->>'correct')::boolean, 'wrong answer rejected';
  begin
    perform public.submit_exercise('sql-select-m2-e1', 'x', 'select 1');
    raise exception 'mission 2 should be locked';
  exception when raise_exception then
    if sqlerrm not like 'Complete as missões%' then raise; end if;
  end;
  begin
    perform public.submit_exercise('sql-join-m1-e1', 'x', 'select 1');
    raise exception 'JOIN stage should be locked';
  exception when raise_exception then
    if sqlerrm not like 'Esta fase%' then raise; end if;
  end;
  begin
    perform public.submit_exam('sql-select', test.exam_answers('sql-select', 10));
    raise exception 'exam should be locked';
  exception when raise_exception then
    if sqlerrm not like 'O Modo Prova%' then raise; end if;
  end;

  r := test.solve_mission('sql-select-m1');
  assert test.has_event(r, 'mission_completed'), 'mission completed';
  assert test.has_event(r, 'achievement'), 'First SELECT achievement';
  assert exists (select 1 from public.user_achievements where user_id = auth.uid() and achievement_id = 'first-select');

  -- Solving again does not give XP again.
  r := test.solve_mission('sql-select-m1');
  assert private.sum_xp(r) = 0, 'no XP farming on review';

  perform test.solve_mission('sql-select-m2');
  -- Initial stage: missions 4 (applied case) and 5 (pitfalls) are bonus missions.
  assert (select tier from public.campaign_stages where id = 'sql-select') = 'inicial', 'initial tier';
  assert (select array_agg(position order by position) from public.missions where stage_id = 'sql-select' and is_optional) = '{4,5}', 'bonus missions';
  begin
    perform public.submit_exercise('sql-select-m5-e1', 'x', 'select 1');
    raise exception 'bonus mission 5 should wait for mission 4';
  exception when raise_exception then
    if sqlerrm not like 'Complete as missões%' then raise; end if;
  end;
  r := test.solve_mission('sql-select-m3');
  assert test.has_event(r, 'exam_unlocked'), 'exam unlocked after the required missions';
  r := test.solve_mission('sql-select-m4');
  assert test.has_event(r, 'mission_completed') and private.sum_xp(r) > 0, 'bonus mission still pays';
  r := test.solve_mission('sql-select-m5');
  assert not test.has_event(r, 'exam_unlocked'), 'exam opens once';
  -- Intermediate stages keep every mission required.
  assert not exists (select 1 from public.missions m join public.campaign_stages s on s.id = m.stage_id
                     where m.is_optional and s.tier is distinct from 'inicial'), 'only initial stages have bonus missions';
  raise notice '✓ sequential verified missions';
end $$;

-- ---------------------------------------------------------------------------
-- 5. Exam mode
-- ---------------------------------------------------------------------------
do $$
declare r jsonb;
begin
  assert (select count(*) from public.exam_questions where stage_id = 'sql-select') = 10, 'bank of 10 questions';
  assert (select exam_pass_score from public.campaign_stages where id = 'sql-select') = 4, 'pass mark shown: 4 of 5';

  -- Each attempt draws 5 questions; a reload returns the same draw.
  r := public.start_exam('sql-select');
  assert (r->>'total')::int = 5 and jsonb_array_length(r->'question_ids') = 5, '5 questions drawn';
  assert (r->>'pass_score')::int = 4, '4 of 5 to pass';
  assert public.start_exam('sql-select')->'question_ids' = r->'question_ids', 'reload keeps the draw';

  r := public.submit_exam('sql-select', test.draw_answers('sql-select', 3));
  assert not (r->>'passed')::boolean, '3/5 fails';
  assert (r->>'score')::int = 3 and (r->>'total')::int = 5, 'score counted on the draw';
  assert jsonb_array_length(r->'review_skills') > 0, 'skills to review returned';
  assert not exists (select 1 from jsonb_array_elements(r->'results') x where x ? 'explanation'), 'no answers leaked on fail';
  assert not exists (select 1 from public.exam_draws where user_id = auth.uid() and stage_id = 'sql-select'), 'draw closed after hand-in';
  assert (select status from public.user_stage_progress where user_id = auth.uid() and stage_id = 'sql-select') = 'exam', 'progress kept';

  -- Retry right away: no waiting time.
  r := public.submit_exam('sql-select', test.draw_answers('sql-select', 4));
  assert (r->>'passed')::boolean, '4/5 passes';
  assert jsonb_array_length(r->'results') = 5, 'results of the drawn questions only';
  assert (select cardinality(question_ids) from public.exam_attempts where user_id = auth.uid() and stage_id = 'sql-select' order by created_at desc limit 1) = 5, 'attempt records its 5 questions';
  assert test.has_event(r->'events', 'boss_unlocked'), 'exam opens the stage boss';
  assert not exists (select 1 from public.user_stage_progress where user_id = auth.uid() and stage_id = 'sql-filters'), 'next stage waits for the boss';
  r := test.defeat_boss('the-archivist');
  assert test.has_event(r->'events', 'stage_completed'), 'boss completes the stage';
  assert test.has_event(r->'events', 'stage_unlocked'), 'next stage unlocked';
  assert exists (select 1 from public.user_stage_progress where user_id = auth.uid() and stage_id = 'sql-filters' and status = 'available');
  raise notice '✓ exam mode';
end $$;

-- ---------------------------------------------------------------------------
-- 6. Boss: lock, damage, recovery quest, hints, defeat
-- ---------------------------------------------------------------------------
do $$
declare r jsonb; fps text[]; v_coins int; v_tokens int; m record;
begin
  perform test.clear_stage('sql-filters');
  perform test.clear_stage('sql-order-by');
  perform test.clear_stage('sql-text');
  for m in select id from public.missions where stage_id = 'sql-group-by' order by position loop
    perform test.solve_mission(m.id);
  end loop;

  begin
    perform public.submit_boss_attempt('the-merchant', 'select 1', array['x']);
    raise exception 'boss should be locked before exam';
  exception when raise_exception then
    if sqlerrm not like 'Este boss%' then raise; end if;
  end;

  r := test.pass_exam('sql-group-by');
  assert test.has_event(r->'events', 'boss_unlocked'), 'boss unlocked by exam';

  -- Two misses create a recovery quest.
  r := public.submit_boss_attempt('the-merchant', 'select 1', array['nope']);
  assert (r->>'damage')::int = 0 and (r->>'hp')::int = 100;
  r := public.submit_boss_attempt('the-merchant', 'select 1', array['nope']);
  assert test.has_event(r->'events', 'recovery_quest'), 'recovery quest after misses';
  assert (select count(*) from public.recovery_quests where user_id = auth.uid() and status = 'open') = 1;

  -- Re-solving exercises of the recovery stage completes it and gives a Hint Token.
  select quantity into v_tokens from public.user_inventory where user_id = auth.uid() and item_id = 'hint-token';
  r := test.solve_mission('sql-group-by-m1') || test.solve_mission('sql-group-by-m2');
  assert test.has_event(r, 'recovery_completed'), 'recovery completed';
  assert (select quantity from public.user_inventory where user_id = auth.uid() and item_id = 'hint-token') = v_tokens + 1;

  -- Hints: sequential, paid with coins or tokens, text hidden until bought.
  assert (select count(*) from public.get_boss_hints('the-merchant') where body is not null) = 0, 'hints hidden';
  begin
    perform public.buy_hint('the-merchant-hint-2', false);
    raise exception 'hint 2 needs hint 1';
  exception when raise_exception then
    if sqlerrm not like 'Libere%' then raise; end if;
  end;
  select coins into v_coins from public.profiles where id = auth.uid();
  r := public.buy_hint('the-merchant-hint-1', false);
  assert r->>'body' like 'Cada linha%', 'hint body returned';
  assert (select coins from public.profiles where id = auth.uid()) = v_coins - 10, 'hint cost charged';
  r := public.buy_hint('the-merchant-hint-2', true);
  assert (select coins from public.profiles where id = auth.uid()) = v_coins - 10, 'token used instead of coins';
  assert (select count(*) from public.get_boss_hints('the-merchant') where body is not null) = 2;

  -- Partial damage persists between attempts.
  select array_agg(k.fingerprint) into fps from private.boss_objective_keys k
  where k.objective_id in ('merchant-revenue', 'merchant-ticket', 'merchant-customers');
  r := public.submit_boss_attempt('the-merchant', 'select ...', fps || array['noise']);
  assert (r->>'damage')::int = 60 and (r->>'hp')::int = 40, format('partial damage: %s', r);
  r := public.submit_boss_attempt('the-merchant', 'select ...', fps);
  assert (r->>'damage')::int = 0, 'same objective does not hit twice';

  select array_agg(k.fingerprint) into fps from private.boss_objective_keys k
  where k.objective_id in ('merchant-new-route', 'merchant-units');
  r := public.submit_boss_attempt('the-merchant', 'select ...', fps);
  assert (r->>'defeated')::boolean, 'boss defeated';
  assert test.has_event(r->'events', 'boss_defeated');
  assert test.has_event(r->'events', 'stage_unlocked'), 'JOIN unlocked';
  assert exists (select 1 from public.user_achievements where user_id = auth.uid() and achievement_id = 'first-boss');
  assert exists (select 1 from public.user_achievements where user_id = auth.uid() and achievement_id = 'merchant-slayer');
  assert (select status from public.user_stage_progress where user_id = auth.uid() and stage_id = 'sql-group-by') = 'completed';
  raise notice '✓ boss battle';
end $$;

-- ---------------------------------------------------------------------------
-- 7. New exercise kinds: choice, typed answer, deliverable, quiz boss
-- ---------------------------------------------------------------------------
do $$
declare r jsonb; v_ex record; v_stage text; v_boss text; fps text[]; n int;
begin
  -- Choice exercise in the first stage of another territory (open in parallel).
  select x.id, m.stage_id into v_ex from public.exercises x join public.missions m on m.id = x.mission_id
  join public.campaign_stages s on s.id = m.stage_id
  where x.kind = 'choice' and m.position = 1 and x.position = 1 and s.position = 1 limit 1;
  if v_ex.id is not null then
    assert exists (select 1 from public.user_stage_progress where user_id = auth.uid() and stage_id = v_ex.stage_id), 'territories open in parallel';
    r := public.submit_exercise(v_ex.id, 'not-the-key', 'B');
    assert not (r->>'correct')::boolean, 'wrong choice rejected';
    r := public.submit_exercise(v_ex.id, (select fingerprint from private.exercise_keys where exercise_id = v_ex.id limit 1), 'A');
    assert (r->>'correct')::boolean and r->>'explanation' is not null, 'choice accepted with explanation';
  end if;

  -- Every accepted variant of a typed answer is a valid key.
  select exercise_id, count(*) into v_ex from private.exercise_keys k join public.exercises x on x.id = k.exercise_id
  where x.kind = 'answer' group by exercise_id having count(*) > 1 limit 1;
  if v_ex.exercise_id is not null then
    assert v_ex.count > 1, 'multiple keys per exercise';
  end if;

  -- Deliverables need real evidence (and a link when the format is url).
  select x.id into v_ex from public.exercises x where x.kind = 'deliverable' and x.answer_format = 'url' limit 1;
  if v_ex.id is not null then
    assert not exists (select 1 from private.exercise_keys where exercise_id = v_ex.id), 'deliverables have no answer key';
  end if;

  -- Quiz boss: one objective per correct answer.
  select b.id, b.stage_id into v_boss, v_stage from public.bosses b where b.kind = 'quiz'
    and exists (select 1 from public.user_stage_progress p where p.user_id = auth.uid() and p.stage_id = b.stage_id) order by b.id limit 1;
  if v_boss is not null then
    perform test.solve_mission(m.id) from public.missions m where m.stage_id = v_stage order by m.position;
    perform test.pass_exam(v_stage);
    select array_agg(k.fingerprint), count(distinct k.objective_id) into fps, n
    from private.boss_objective_keys k join public.boss_objectives o on o.id = k.objective_id
    where o.boss_id = v_boss and o.position = 1;
    r := public.submit_boss_attempt(v_boss, 'quiz: 1 resposta', fps);
    assert (r->>'damage')::int = (select damage from public.boss_objectives where boss_id = v_boss and position = 1), format('quiz partial damage: %s', r);
    r := test.defeat_boss(v_boss);
    assert test.has_event(r->'events', 'boss_defeated');
  end if;
  raise notice '✓ choice, typed answer, deliverable and quiz boss';
end $$;

do $$
declare r jsonb; v_id text;
begin
  select x.id into v_id from public.exercises x join public.missions m on m.id = x.mission_id
  join public.user_stage_progress p on p.stage_id = m.stage_id and p.user_id = auth.uid()
  where x.kind = 'deliverable' and m.position = 1 and x.position = 1 limit 1;
  if v_id is not null then
    r := public.submit_exercise(v_id, null, 'curto');
    assert not (r->>'correct')::boolean, 'short evidence rejected';
  end if;
  raise notice '✓ deliverable evidence';
end $$;

-- ---------------------------------------------------------------------------
-- 8. Every territory, levels, titles, masters and the First Data Job
-- ---------------------------------------------------------------------------
do $$
declare st record;
begin
  for st in select s.id from public.campaign_stages s join public.campaigns c on c.id = s.campaign_id
            where s.is_published and c.is_published order by c.sort_order, s.position loop
    if not exists (select 1 from public.user_stage_progress where user_id = auth.uid() and stage_id = st.id and status = 'completed') then
      if not exists (select 1 from public.user_stage_progress where user_id = auth.uid() and stage_id = st.id) then
        raise exception 'stage % is locked although the previous one is completed', st.id;
      end if;
      perform test.clear_stage(st.id);
    end if;
  end loop;
  assert not exists (select 1 from public.user_stage_progress where user_id = auth.uid() and status <> 'completed'), 'all stages completed';
  assert exists (select 1 from public.user_achievements where user_id = auth.uid() and achievement_id = 'sql-master'), 'SQL Master';
  assert (select count(*) from public.user_achievements where user_id = auth.uid()
          and achievement_id in ('python-master', 'powerbi-master', 'project-master', 'english-master', 'career-master')) = 5, 'every territory master';
  assert exists (select 1 from public.user_achievements where user_id = auth.uid() and achievement_id = 'final-boss'), 'First Data Job conquered';
  assert (select level from public.profiles where id = auth.uid()) = private.level_for_xp((select xp_total from public.profiles where id = auth.uid()));
  assert (select xp_total from public.profiles where id = auth.uid()) = (select sum(amount) from public.xp_transactions where user_id = auth.uid()), 'xp ledger matches';
  assert (select coins from public.profiles where id = auth.uid()) = (select sum(amount) from public.coin_transactions where user_id = auth.uid()), 'coin ledger matches';
  raise notice '✓ all territories: % stages, level %, % XP, % coins, title %',
    (select count(*) from public.user_stage_progress where user_id = auth.uid()),
    (select level from public.profiles where id = auth.uid()),
    (select xp_total from public.profiles where id = auth.uid()),
    (select coins from public.profiles where id = auth.uid()),
    (select title_id from public.profiles where id = auth.uid());
end $$;

-- ---------------------------------------------------------------------------
-- 8b. Modo Pesadelo: optional, locked behind the base boss, no stage effects
-- ---------------------------------------------------------------------------
do $$
declare r jsonb; v_boss record; v_done bigint; v_defeated timestamptz;
begin
  assert (select count(*) from public.bosses where requires_boss_id is not null) = 7, '7 nightmare bosses';
  assert not exists (select 1 from public.bosses n join public.bosses b on b.id = n.requires_boss_id where n.stage_id <> b.stage_id), 'nightmare lives in its base boss stage';
  assert not exists (select 1 from public.boss_hint_slots h join public.bosses b on b.id = h.boss_id where b.requires_boss_id is not null), 'nightmares have no hints';

  select defeated_at into v_defeated from public.user_bosses where user_id = auth.uid() and boss_id = 'the-sovereign';
  update public.user_bosses set defeated_at = null where user_id = auth.uid() and boss_id = 'the-sovereign';
  begin
    perform test.defeat_boss('the-sovereign-nightmare');
    raise exception 'nightmare should be locked';
  exception when raise_exception then
    if sqlerrm not like 'O Modo Pesadelo abre depois%' then raise; end if;
  end;
  update public.user_bosses set defeated_at = v_defeated where user_id = auth.uid() and boss_id = 'the-sovereign';

  select count(*) into v_done from public.user_stage_progress where user_id = auth.uid() and status = 'completed';
  for v_boss in select id, max_hp from public.bosses where requires_boss_id is not null order by id loop
    assert v_boss.max_hp = 150, format('%s has 150 HP', v_boss.id);
    r := test.defeat_boss(v_boss.id);
    assert not test.has_event(r->'events', 'stage_completed'), 'nightmare does not complete the stage';
  end loop;
  assert (select count(*) from public.user_stage_progress where user_id = auth.uid() and status = 'completed') = v_done, 'stage progress unchanged';
  assert exists (select 1 from public.user_achievements where user_id = auth.uid() and achievement_id = 'nightmare-legend'), 'Lenda dos Dados';
  raise notice '✓ nightmare mode: locked first, 7 defeated, Lenda dos Dados unlocked';
end $$;

-- ---------------------------------------------------------------------------
-- 8c. Grimório de Revisão, Simulado and Mapa de Fraquezas
-- ---------------------------------------------------------------------------
do $$
declare r jsonb; v_ex text; v_fp text; v_today date := private.today(auth.uid()); v_xp int; v_test uuid; v_ids text[]; i int;
begin
  assert (select count(*) from public.user_reviews where user_id = auth.uid()) =
         (select count(distinct a.exercise_id) from public.mission_attempts a join public.exercises e on e.id = a.exercise_id
          where a.user_id = auth.uid() and a.correct and e.kind <> 'deliverable'), 'every solved exercise enters the Grimório';
  assert not exists (select 1 from public.user_reviews r join public.exercises e on e.id = r.exercise_id
                     where r.user_id = auth.uid() and e.kind = 'deliverable'), 'deliverables stay out';
  assert (get_review_queue()->>'due')::int = 0, 'nothing due on the day it was solved';

  select r.exercise_id into v_ex from public.user_reviews r join public.exercises e on e.id = r.exercise_id
  where r.user_id = auth.uid() and e.kind = 'sql' order by r.exercise_id limit 1;
  select fingerprint into v_fp from private.exercise_keys where exercise_id = v_ex limit 1;
  begin
    perform public.submit_review(v_ex, v_fp, 'select 1');
    raise exception 'card not due should be refused';
  exception when raise_exception then
    if sqlerrm not like 'Este card só volta%' then raise; end if;
  end;

  update public.user_reviews set due_on = v_today, box = 3 where user_id = auth.uid() and exercise_id = v_ex;
  assert (public.get_review_queue()->>'due')::int = 1, 'one card due';
  r := public.submit_review(v_ex, 'wrong', 'select 2');
  assert not (r->>'correct')::boolean and (r->>'box')::int = 1 and (r->>'due_on')::date = v_today + 1, format('miss resets the card: %s', r);
  assert (select lapses from public.user_reviews where user_id = auth.uid() and exercise_id = v_ex) = 1;

  update public.user_reviews set due_on = v_today where user_id = auth.uid() and exercise_id = v_ex;
  select xp_total into v_xp from public.profiles where id = auth.uid();
  r := public.submit_review(v_ex, v_fp, 'select 3');
  assert (r->>'correct')::boolean and (r->>'box')::int = 2 and (r->>'due_on')::date = v_today + 3, format('hit promotes the card: %s', r);
  assert (select xp_total from public.profiles where id = auth.uid()) = v_xp + 5, 'review XP';
  raise notice '✓ grimório: enrolment, due dates, Leitner boxes';

  r := public.start_mock_test('sql-kingdom', 10, 30);
  v_test := (r->>'id')::uuid;
  select array_agg(x) into v_ids from jsonb_array_elements_text(r->'exercise_ids') x;
  assert cardinality(v_ids) = 10, 'ten questions';
  assert not exists (select 1 from public.exercises where id = any (v_ids) and kind = 'deliverable'), 'no deliverables';
  assert (public.start_mock_test('sql-kingdom')->>'id')::uuid = v_test, 'one open test at a time';
  for i in 1..10 loop
    if i <= 8 then
      select fingerprint into v_fp from private.exercise_keys where exercise_id = v_ids[i] limit 1;
    else
      v_fp := 'wrong';
    end if;
    r := public.submit_mock_answer(v_test, v_ids[i], v_fp, 'resposta');
  end loop;
  assert (r->>'answered')::int = 10;
  assert public.get_mock_test(v_test)->'results' = 'null'::jsonb, 'no correctness before the end';
  select xp_total into v_xp from public.profiles where id = auth.uid();
  r := public.finish_mock_test(v_test);
  assert (r->>'score')::int = 8 and (r->>'passed')::boolean, format('8/10 passes: %s', r);
  assert (select xp_total from public.profiles where id = auth.uid()) >= v_xp + 8 * 15 + 50, 'mock XP';
  assert (public.finish_mock_test(v_test)->>'score')::int = 8, 'finish is idempotent';
  begin
    perform public.submit_mock_answer(v_test, v_ids[1], 'x', 'late');
    raise exception 'answer after finish should fail';
  exception when raise_exception then
    if sqlerrm <> 'Este simulado já foi finalizado' then raise; end if;
  end;
  assert exists (select 1 from public.user_achievements where user_id = auth.uid() and achievement_id = 'mock-pass'), 'Aprovado no Simulado';
  raise notice '✓ simulado: timed test, hidden answers, score and rewards';

  r := public.get_weakness_map();
  assert jsonb_array_length(r->'stages') = (select count(*) from public.user_stage_progress p join public.campaign_stages s on s.id = p.stage_id
                                            where p.user_id = auth.uid() and s.is_published), format('every reached stage on the map: %s', jsonb_array_length(r->'stages'));
  assert (select (s->>'mission_solved')::int from jsonb_array_elements(r->'stages') s where s->>'stage_id' = 'sql-select') > 0;
  assert (select sum((s->>'mock_answers')::int) from jsonb_array_elements(r->'stages') s) = 10, 'mock answers counted';
  raise notice '✓ mapa de fraquezas';
end $$;

-- ---------------------------------------------------------------------------
-- 8d. Treinos (Code Review, Caso do Stakeholder) and Desafio Diário
-- ---------------------------------------------------------------------------
select test.act_as(:'B');
do $$
begin
  perform public.submit_drill_step('cr-net-revenue-s1', 'x', 'B');
  raise exception 'drill should be locked for B';
exception when raise_exception then
  if sqlerrm not like 'Conclua a fase%' then raise; end if;
  raise notice '✓ drills: locked until the stage is completed';
end $$;
select test.act_as(:'A');

do $$
declare r jsonb; v_step record; v_xp int; v_drill text := 'cr-net-revenue'; v_ex text; v_fp text;
  v_today date := private.today(auth.uid()); v_other text;
begin
  assert (select count(*) from public.drills where mode = 'review') >= 8 and (select count(*) from public.drills where mode = 'stakeholder') >= 6, 'drill content';
  assert not exists (select 1 from public.drills d where not exists (select 1 from public.exercises e where e.drill_id = d.id)), 'every drill has steps';
  assert not exists (select 1 from public.exercises e where e.drill_id is not null and not exists (
    select 1 from private.exercise_keys k where k.exercise_id = e.id)), 'every step has a key';

  begin
    perform public.submit_drill_step(v_drill || '-s2', (select fingerprint from private.exercise_keys where exercise_id = v_drill || '-s2' limit 1), 'select 1');
    raise exception 'step order should be enforced';
  exception when raise_exception then
    if sqlerrm <> 'Resolva a etapa anterior primeiro' then raise; end if;
  end;

  r := public.submit_drill_step(v_drill || '-s1', 'wrong', 'opção 1');
  assert not (r->>'correct')::boolean and r->>'explanation' is null, 'wrong step, no explanation';

  select xp_total into v_xp from public.profiles where id = auth.uid();
  for v_step in select e.id, (select k.fingerprint from private.exercise_keys k where k.exercise_id = e.id limit 1) as fp
                from public.exercises e where e.drill_id = v_drill order by e.position loop
    r := public.submit_drill_step(v_step.id, v_step.fp, 'resposta');
    assert (r->>'correct')::boolean, format('step %s accepted', v_step.id);
  end loop;
  assert (r->>'drill_completed')::boolean, 'last step completes the drill';
  assert (select xp_total from public.profiles where id = auth.uid()) >= v_xp + 120, 'drill XP';
  assert exists (select 1 from public.user_drills where user_id = auth.uid() and drill_id = v_drill);
  r := public.submit_drill_step(v_drill || '-s1', (select fingerprint from private.exercise_keys where exercise_id = v_drill || '-s1' limit 1), 'de novo');
  assert (r->>'review')::boolean and not (r->>'drill_completed')::boolean and private.sum_xp(r->'events') = 0, 'replay pays nothing';
  assert exists (select 1 from public.activity_log where user_id = auth.uid() and kind = 'drill'), 'drill in the history';
  raise notice '✓ drills: ordered steps, completion reward once';

  -- Desafio Diário: the same exercise for everyone, one reward a day, streak bonus.
  r := public.get_daily_challenge();
  v_ex := r->>'exercise_id';
  assert v_ex is not null and not (r->>'solved')::boolean, 'challenge of the day';
  assert (select kind from public.exercises where id = v_ex) in ('sql', 'python', 'choice', 'answer');
  assert private.daily_exercise(v_today) = v_ex and private.daily_exercise(v_today + 1) is not null;
  select string_agg(private.daily_exercise(v_today + i), ',') into v_other from generate_series(0, 6) i;
  assert (select count(distinct x) from unnest(string_to_array(v_other, ',')) x) >= 5, 'the challenge changes from day to day';

  insert into public.daily_challenge_results (user_id, day, exercise_id, attempts, solved_at, xp) values
    (auth.uid(), v_today - 2, v_ex, 1, now() - interval '2 days', 40),
    (auth.uid(), v_today - 1, v_ex, 1, now() - interval '1 day', 45);
  assert private.daily_streak(auth.uid()) = 2, 'streak still alive until today ends';

  r := public.submit_daily_challenge('wrong', 'x');
  assert not (r->>'correct')::boolean;
  select fingerprint into v_fp from private.exercise_keys where exercise_id = v_ex limit 1;
  r := public.submit_daily_challenge(v_fp, 'certo');
  assert (r->>'correct')::boolean and (r->>'streak')::int = 3, format('solved with streak 3: %s', r);
  assert (select xp from public.daily_challenge_results where user_id = auth.uid() and day = v_today) = 50, 'XP 40 + 2 x 5 streak bonus';
  assert (select attempts from public.daily_challenge_results where user_id = auth.uid() and day = v_today) = 2;
  r := public.submit_daily_challenge(v_fp, 'de novo');
  assert (r->>'review')::boolean and private.sum_xp(r->'events') = 0, 'one reward a day';
  r := public.get_daily_challenge();
  assert (r->>'solved')::boolean and (r->>'streak')::int = 3 and (r->>'total_solved')::int = 3 and (r->>'solvers_today')::int = 1;

  delete from public.daily_challenge_results where user_id = auth.uid() and day = v_today - 1;
  assert private.daily_streak(auth.uid()) = 1, 'a missed day breaks the streak';
  raise notice '✓ desafio diário: same exercise, single reward, streak bonus';
end $$;

select test.act_as(:'B');
do $$
begin
  assert (public.get_daily_challenge()->>'exercise_id') = private.daily_exercise(private.today(auth.uid())), 'B gets the same challenge';
  assert (public.get_daily_challenge()->>'solvers_today')::int = 1, 'A already solved today';
end $$;
select test.act_as(:'A');

-- ---------------------------------------------------------------------------
-- 9. Shop, items, projects
-- ---------------------------------------------------------------------------
do $$
declare r jsonb; v_reward uuid; v_coins int; v_project uuid;
begin
  select id into v_reward from public.rewards where user_id = auth.uid() order by cost limit 1;
  select coins into v_coins from public.profiles where id = auth.uid();
  r := public.redeem_reward(v_reward);
  assert test.has_event(r->'events', 'reward_redeemed');
  assert (select coins from public.profiles where id = auth.uid()) = v_coins - (select cost from public.rewards where id = v_reward);
  assert (select count(*) from public.reward_redemptions where user_id = auth.uid()) = 1;

  r := public.buy_item('xp-boost');
  r := public.use_item('xp-boost');
  assert (select xp_boost_until from public.profiles where id = auth.uid()) > now() + interval '23 hours', 'boost active';
  r := public.log_study_session('sql', null, 30, 0, null, false);
  assert private.sum_xp(r->'events') = 30, format('boosted XP 20 -> 30, got %s', private.sum_xp(r->'events'));

  update public.profiles set coins = 0 where id = auth.uid();
  update public.coin_transactions set amount = 0 where user_id = auth.uid();
  begin
    perform public.redeem_reward(v_reward);
    raise exception 'redeem without coins should fail';
  exception when raise_exception then
    if sqlerrm not like 'Data Coins insuficientes%' then raise; end if;
  end;

  insert into public.projects (user_id, name, status, github_url) values (auth.uid(), 'Vendas', 'completed', 'https://github.com/x/vendas')
  returning id into v_project;
  r := public.claim_project_rewards(v_project);
  assert private.sum_xp(r->'events') >= 350, 'project + publish XP';
  r := public.claim_project_rewards(v_project);
  assert private.sum_xp(r->'events') = 0, 'project rewards only once';
  raise notice '✓ shop, items and projects';
end $$;

-- ---------------------------------------------------------------------------
-- 10. Hardening: farming paths and races closed in the code review
-- ---------------------------------------------------------------------------
do $$
declare r jsonb; v_project uuid; v_boss text; v_fps text[]; v_obj text; v_fp text;
begin
  -- Projects: deleting and re-creating a rewarded project does not pay again.
  insert into public.projects (user_id, name, status, github_url) values (auth.uid(), 'Farm', 'completed', 'https://github.com/x/farm')
  returning id into v_project;
  begin
    perform public.claim_project_rewards(v_project);
    raise exception 'second project in 24h should fail';
  exception when raise_exception then
    if sqlerrm not like 'Você já recebeu a recompensa de um projeto%' then raise; end if;
  end;

  -- Time zone: only real names, and not twice in a row.
  begin
    update public.profiles set timezone = '<+167>-167' where id = auth.uid();
    raise exception 'POSIX offset should be rejected';
  exception when invalid_parameter_value then null;
  end;
  update public.profiles set timezone = 'Europe/Lisbon' where id = auth.uid();
  begin
    update public.profiles set timezone = 'Asia/Tokyo' where id = auth.uid();
    raise exception 'second change in 7 days should fail';
  exception when raise_exception then
    if sqlerrm not like 'O fuso horário só pode ser trocado%' then raise; end if;
  end;

  -- Study sessions: daily cap on minutes and one Daily Minimum per day.
  begin
    perform public.log_study_session('sql', null, 600, 0, null, false);
    raise exception 'daily study cap should fail';
  exception when raise_exception then
    if sqlerrm not like 'Limite de 600 minutos%' then raise; end if;
  end;
  -- The time zone just changed, so "today" may be a new day: make sure one
  -- Daily Minimum exists today before checking the second one fails.
  begin
    perform public.log_study_session('sql', null, 5, 0, null, true);
  exception when raise_exception then null;
  end;
  begin
    perform public.log_study_session('sql', null, 5, 0, null, true);
    raise exception 'second Daily Minimum should fail';
  exception when raise_exception then
    if sqlerrm not like 'O Daily Minimum já foi registrado%' then raise; end if;
  end;

  -- Streak never moves to a day before the last active one.
  assert private.touch_streak(auth.uid(), (select last_active_date - 1 from public.streaks where user_id = auth.uid())) = '[]'::jsonb,
    'streak ignores an earlier day';

  -- Quiz boss: a list of guesses for one question is refused.
  select o.boss_id, o.id into v_boss, v_obj from public.boss_objectives o
  where o.mode = 'choice' order by o.boss_id, o.position limit 1;
  insert into public.user_stage_progress (user_id, stage_id, status)
  select auth.uid(), b.stage_id, 'boss' from public.bosses b where b.id = v_boss
  on conflict (user_id, stage_id) do update set status = 'boss';
  -- Start this boss from scratch (section 8 already defeated every boss).
  delete from public.user_bosses where user_id = auth.uid() and boss_id = v_boss;
  delete from public.recovery_quests where user_id = auth.uid() and boss_id = v_boss;
  delete from public.boss_attempts where user_id = auth.uid() and boss_id = v_boss;
  select array_agg(encode(sha256(convert_to('c|' || v_obj || '|' || i, 'UTF8')), 'hex')) into v_fps from generate_series(1, 2) i;
  begin
    perform public.submit_boss_attempt(v_boss, 'chute', v_fps);
    raise exception 'two answers for one question should fail';
  exception when raise_exception then
    if sqlerrm not like 'Envie uma resposta por pergunta%' then raise; end if;
  end;
  begin
    perform public.submit_boss_attempt(v_boss, 'chute',
      (select array_agg(md5(i::text)) from generate_series(1, 50) i));
    raise exception 'more answers than questions should fail';
  exception when raise_exception then
    if sqlerrm not like 'Envie uma resposta por pergunta%' then raise; end if;
  end;

  -- Boss cooldown: two attacks in the same instant.
  update public.game_config set value = 3 where key = 'boss_attempt_cooldown_seconds';
  perform public.submit_boss_attempt(v_boss, 'vazio', '{}');
  begin
    perform public.submit_boss_attempt(v_boss, 'vazio', '{}');
    raise exception 'boss cooldown should fail';
  exception when raise_exception then
    if sqlerrm not like 'Calma, aventureiro%' then raise; end if;
  end;
  update public.game_config set value = 0 where key = 'boss_attempt_cooldown_seconds';

  -- Recovery Quest: misses reset when the quest opens, and one quest per objective.
  perform public.submit_boss_attempt(v_boss, 'vazio', '{}');
  assert (select count(*) from public.recovery_quests where user_id = auth.uid() and boss_id = v_boss) = 1, 'quest after two misses';
  assert (select misses_in_row from public.user_bosses where user_id = auth.uid() and boss_id = v_boss) = 0, 'misses reset';
  update public.recovery_quests set status = 'completed' where user_id = auth.uid() and boss_id = v_boss;
  perform public.submit_boss_attempt(v_boss, 'vazio', '{}');
  perform public.submit_boss_attempt(v_boss, 'vazio', '{}');
  assert (select count(*) from public.recovery_quests where user_id = auth.uid() and boss_id = v_boss and objective_id = v_obj) = 1,
    'never a second quest for the same objective';

  -- The same exercise counts once for a Recovery Quest.
  insert into public.recovery_quests (user_id, boss_id, stage_id, title, description, required)
  select auth.uid(), b.id, b.stage_id, 'Teste', 'Teste', 3 from public.bosses b where b.id = 'the-archivist';
  select e.id, (select k.fingerprint from private.exercise_keys k where k.exercise_id = e.id limit 1) into v_obj, v_fp
  from public.exercises e where e.mission_id = 'sql-select-m1' and e.kind <> 'deliverable' order by e.position limit 1;
  r := public.submit_exercise(v_obj, v_fp, 'select 1');
  r := public.submit_exercise(v_obj, v_fp, 'select 1');
  assert (select progress from public.recovery_quests where user_id = auth.uid() and title = 'Teste') = 1, 'distinct exercises only';

  -- Failed exam: no per-question key, and a cooldown before the next try.
  update public.game_config set value = 120 where key = 'exam_retry_cooldown_seconds';
  update public.exam_attempts set created_at = created_at - interval '1 hour' where user_id = auth.uid();
  r := public.submit_exam('sql-select', test.exam_answers('sql-select', 0));
  assert not (r->>'passed')::boolean and jsonb_array_length(r->'results') = 0, 'failed exam hides the per-question results';
  assert jsonb_array_length(r->'review_skills') > 0, 'failed exam still lists the skills';
  begin
    perform public.submit_exam('sql-select', test.exam_answers('sql-select', 0));
    raise exception 'exam cooldown should fail';
  exception when raise_exception then
    if sqlerrm not like 'Revise as habilidades indicadas%' then raise; end if;
  end;
  update public.game_config set value = 0 where key = 'exam_retry_cooldown_seconds';
  -- A client without the draw (old app version) is graded on the whole bank, 80%.
  r := public.submit_exam('sql-select', test.exam_answers('sql-select', 8));
  assert (r->>'passed')::boolean and (r->>'total')::int = 10 and (r->>'pass_score')::int = 8, 'legacy client: 8 of 10';

  -- New tables only readable by players.
  assert not has_table_privilege('authenticated', 'public.mock_tests', 'insert'), 'mock_tests read-only';
  assert not has_table_privilege('authenticated', 'public.daily_challenge_results', 'delete'), 'daily results read-only';
  raise notice '✓ hardening: projects, time zone, study cap, quiz boss, recovery, exam';
end $$;

-- ---------------------------------------------------------------------------
-- Content lifecycle: archived, never deleted; history is protected.
-- ---------------------------------------------------------------------------
insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-00000000000c', 'c@example.com', '{}');
select test.act_as('00000000-0000-0000-0000-00000000000c');
do $$
declare r jsonb; v_fp text;
begin
  perform test.solve_mission('sql-select-m1');
  -- Player history can no longer be erased by deleting content.
  begin
    delete from public.exercises where id = 'sql-select-m1-e1';
    raise exception 'deleting a played exercise should fail';
  exception when foreign_key_violation then null;
  end;
  begin
    delete from public.missions where id = 'sql-select-m1';
    raise exception 'deleting a completed mission should fail';
  exception when foreign_key_violation then null;
  end;

  -- An archived exercise cannot be played and no longer gates its mission.
  update public.exercises set archived_at = now() where id = 'sql-select-m2-e5';
  begin
    perform public.submit_exercise('sql-select-m2-e5', 'x', 'select 1');
    raise exception 'archived exercise should be rejected';
  exception when raise_exception then
    if sqlerrm not like 'Este exercício foi aposentado%' then raise; end if;
  end;
  for r in select to_jsonb(x) from (select e.id, (select k.fingerprint from private.exercise_keys k where k.exercise_id = e.id limit 1) as fp
                                    from public.exercises e where e.mission_id = 'sql-select-m2' and e.archived_at is null order by e.position) x loop
    perform public.submit_exercise(r->>'id', r->>'fp', 'select 1');
  end loop;
  assert exists (select 1 from public.user_missions where user_id = auth.uid() and mission_id = 'sql-select-m2'), 'mission completes without the archived exercise';
  assert not exists (select 1 from jsonb_array_elements(public.get_review_queue(100)->'cards') c where c->>'exercise_id' = 'sql-select-m2-e5'), 'archived card leaves the review queue';

  -- Archiving a required mission can complete the stage's requirements: the
  -- reconcile run by the seed moves the player forward, never back.
  update public.missions set archived_at = now() where id = 'sql-select-m3';
  assert private.reconcile_stage_progress() >= 1, 'reconcile moved someone';
  assert (select status from public.user_stage_progress where user_id = auth.uid() and stage_id = 'sql-select') = 'exam', 'exam opened by reconcile';
  assert private.reconcile_stage_progress() = 0, 'reconcile is idempotent';

  -- Archived exam questions are never drawn.
  update public.exam_questions set archived_at = now() where stage_id = 'sql-select' and position > 5;
  assert (select count(*) from jsonb_array_elements_text(public.start_exam('sql-select')->'question_ids') q(id)
          join public.exam_questions x on x.id = q.id where x.archived_at is null) = 5, 'only active questions drawn';

  -- Undo, like a seed run that brings the content back.
  update public.exercises set archived_at = null where id = 'sql-select-m2-e5';
  update public.missions set archived_at = null where id = 'sql-select-m3';
  update public.exam_questions set archived_at = null where stage_id = 'sql-select';
  raise notice '✓ content lifecycle: archive instead of delete, protected history, reconcile';
end $$;

-- ---------------------------------------------------------------------------
-- Valid day, measured time, late logs and edits (Etapa 2)
-- ---------------------------------------------------------------------------
insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-00000000000d', 'd@example.com', '{}');
select test.act_as('00000000-0000-0000-0000-00000000000d');
do $$
declare
  v_uid uuid := auth.uid(); r jsonb; v_today date; v_id uuid; v_fp text;
begin
  update public.profiles set timezone = 'America/Sao_Paulo', timezone_changed_at = null where id = v_uid;
  v_today := private.today(v_uid);

  -- The study day follows the player's time zone: 23:59 and 00:00 in São Paulo
  -- are two days, and 01:30 UTC is still the day before there.
  assert private.local_day(v_uid, '2026-03-10 23:59:00-03') = '2026-03-10' and private.local_day(v_uid, '2026-03-11 00:00:00-03') = '2026-03-11', 'midnight in São Paulo';
  assert private.local_day(v_uid, '2026-03-11 01:30:00+00') = '2026-03-10', 'UTC 01:30 is the previous day in São Paulo';

  -- A wrong attempt alone does not make the day...
  perform public.submit_exercise('sql-select-m1-e1', 'wrong', 'select 1');
  assert not coalesce((select minimum_met from public.daily_goals where user_id = v_uid and goal_date = v_today), false), 'one wrong attempt is not a day';
  assert (select attempts_done from public.daily_goals where user_id = v_uid and goal_date = v_today) = 1, 'wrong attempt counted';
  -- ...but with 5 measured minutes it does. The same minute twice counts once.
  r := public.record_study_pulse('sql', 'mission');
  assert (r->>'counted')::boolean, 'first pulse counted';
  r := public.record_study_pulse('sql', 'mission');
  assert not (r->>'counted')::boolean, 'same minute, second tab: not counted';
  insert into public.study_minutes (user_id, minute, day, subject_id, activity)
  select v_uid, date_trunc('minute', now()) - make_interval(mins => i), v_today, 'sql', 'mission' from generate_series(1, 3) i;
  perform private.record_day(v_uid, v_today, p_internal => 3);
  assert not (select minimum_met from public.daily_goals where user_id = v_uid and goal_date = v_today), '4 minutes are not enough';
  insert into public.study_minutes (user_id, minute, day, subject_id, activity)
  values (v_uid, date_trunc('minute', now()) - interval '10 minutes', v_today, 'sql', 'mission');
  perform private.record_day(v_uid, v_today, p_internal => 1);
  assert (select minimum_met from public.daily_goals where user_id = v_uid and goal_date = v_today), 'wrong attempt + 5 measured minutes = valid day';
  assert (select current_streak from public.streaks where user_id = v_uid) = 1, 'streak 1';

  -- A handed-in Modo Prova makes a day too (yesterday, through the trigger path).
  perform private.record_day(v_uid, v_today - 1, p_exams => 1);
  assert (select minimum_met from public.daily_goals where user_id = v_uid and goal_date = v_today - 1), 'exam day is valid';
  assert (select current_streak from public.streaks where user_id = v_uid) = 2, 'streak 2';

  -- External study: up to 7 days back, never in the future.
  begin
    perform public.log_study_session('python', null, 30, 0, null, false, v_today - 8);
    raise exception 'logging 8 days back should fail';
  exception when raise_exception then if sqlerrm not like 'Data inválida%' then raise; end if;
  end;
  begin
    perform public.log_study_session('python', null, 30, 0, null, false, v_today + 1);
    raise exception 'logging tomorrow should fail';
  exception when raise_exception then if sqlerrm not like 'Data inválida%' then raise; end if;
  end;
  r := public.log_study_session('python', 'pandas', 30, 0, null, false, v_today - 2);
  assert (select current_streak from public.streaks where user_id = v_uid) = 3, 'late log for 2 days ago: streak 3';
  assert (select coins_awarded from public.study_sessions where user_id = v_uid and session_date = v_today - 2) = 3, 'late log pays like a normal one';

  -- Chart totals reconcile with the records: measured minutes + logged minutes.
  r := public.get_study_time(v_today - 7, v_today);
  assert (select sum((x->>'internal')::int) from jsonb_array_elements(r) x) = (select count(*) from public.study_minutes where user_id = v_uid), 'internal total';
  assert (select sum((x->>'external')::int) from jsonb_array_elements(r) x)
       = (select sum(minutes) from public.study_sessions where user_id = v_uid and deleted_at is null), 'external total';

  -- Editing: within 24 hours; taking a day below the minimum un-validates it.
  select id into v_id from public.study_sessions where user_id = v_uid and session_date = v_today - 2;
  r := public.update_study_session(v_id, 'python', 'pandas', 10, 0, 'corrigido');
  assert not (select minimum_met from public.daily_goals where user_id = v_uid and goal_date = v_today - 2), 'edited below the minimum';
  assert (select current_streak from public.streaks where user_id = v_uid) = 2, 'streak follows the correction';
  assert (select xp_awarded from public.study_sessions where id = v_id) > 0, 'XP stays as paid';
  r := public.update_study_session(v_id, 'python', 'pandas', 20, 0, null);
  assert (select current_streak from public.streaks where user_id = v_uid) = 3, 'fixed back';
  assert (select count(*) from public.coin_transactions where user_id = v_uid and source_type = 'daily_minimum' and source_id = (v_today - 2)::text) = 1,
    'daily minimum coins paid once per day';
  r := public.update_study_session(v_id, null, null, null, null, null, true);
  assert (select deleted_at is not null from public.study_sessions where id = v_id), 'soft delete';
  -- The cap still counts the deleted session: deleting does not free XP.
  assert (select sum(rewarded_minutes) from public.study_sessions where user_id = v_uid) = 30, 'rewarded minutes kept';
  perform public.log_study_session('sql', null, 15, 0, null, false);
  update public.study_sessions set created_at = now() - interval '25 hours' where user_id = v_uid;
  select id into v_id from public.study_sessions where user_id = v_uid and deleted_at is null;
  begin
    perform public.update_study_session(v_id, 'python', null, 40, 0, null);
    raise exception 'edit after 24h should fail';
  exception when raise_exception then if sqlerrm not like 'Registros só podem ser editados%' then raise; end if;
  end;

  -- Players only read their own new rows.
  assert has_table_privilege('authenticated', 'public.study_minutes', 'select')
     and not has_table_privilege('authenticated', 'public.study_minutes', 'insert')
     and not has_table_privilege('authenticated', 'public.streak_protections', 'insert'), 'new tables read-only';
  raise notice '✓ valid day, measured minutes, late logs, edits and time zones';
end $$;

-- ---------------------------------------------------------------------------
-- Hints, explanations, skills and common errors (Etapa 4)
-- ---------------------------------------------------------------------------
-- Content: every exercise of the SQL, Python and Power BI stages has skills and
-- 3 hints; every SQL/Python one has an explanation.
do $$
begin
  assert not exists (
    select 1 from public.exercises e join public.missions m on m.id = e.mission_id
    join public.campaign_stages s on s.id = m.stage_id
    where s.tier is not null and e.archived_at is null
      and (e.hint_count <> 3 or cardinality(e.skill_tags) not between 1 and 3
        or (select count(*) from private.exercise_hints h where h.exercise_id = e.id) <> 3
        or (e.kind in ('sql', 'python') and not exists (select 1 from private.exercise_explanations x where x.exercise_id = e.id))
        or (e.kind in ('sql', 'python') and e.expected_row_count is null))
  ), 'tiered exercises carry skills, 3 hints, an explanation and the expected shape';
  assert exists (select 1 from private.exercise_common_errors), 'seed ships common errors';
  raise notice '✓ content: skills, hints, explanations and common errors';
end $$;

insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-00000000000e', 'e@example.com', '{}');
select test.act_as('00000000-0000-0000-0000-00000000000e');
do $$
declare
  v_uid uuid := auth.uid(); r jsonb; v_ex text := 'sql-select-m1-e2'; v_xp int;
begin
  -- Hints open in order, are free and are remembered.
  v_xp := (select xp_total from public.profiles where id = v_uid);
  begin
    perform public.get_exercise_hint(v_ex, 2);
    raise exception 'hint 2 before hint 1 should fail';
  exception when raise_exception then if sqlerrm not like 'Abra a dica 1%' then raise; end if;
  end;
  r := public.get_exercise_hint(v_ex, 1);
  assert (r->>'level')::int = 1 and length(r->>'body') > 0, 'hint 1';
  r := public.get_exercise_hint(v_ex, 1);
  assert (select count(*) from public.hint_uses where user_id = v_uid and exercise_id = v_ex) = 1, 'reopening is not a new use';
  r := public.get_exercise_hint(v_ex, 2);
  assert jsonb_array_length(public.get_opened_hints(v_ex)) = 2, 'opened hints come back after a reload';
  assert (select xp_total from public.profiles where id = v_uid) = v_xp, 'hints cost nothing';
  begin
    perform public.get_exercise_hint(v_ex, 4);
    raise exception 'hint 4 should not exist';
  exception when raise_exception then if sqlerrm not like 'Este exercício não tem essa dica%' then raise; end if;
  end;
  -- A stage the player has not opened gives no help.
  begin
    perform public.get_exercise_hint('sql-join-m1-e1', 1);
    raise exception 'locked stage hint should fail';
  exception when raise_exception then if sqlerrm not like 'Exercício indisponível%' then raise; end if;
  end;

  -- The commented solution: locked until solved, or 3 misses with every hint open.
  r := public.get_exercise_explanation(v_ex);
  assert not (r->>'available')::boolean, 'explanation locked at first';
  perform public.submit_exercise(v_ex, 'wrong-1', 'select 1');
  perform public.submit_exercise(v_ex, 'wrong-2', 'select 2');
  perform public.submit_exercise(v_ex, 'wrong-3', 'select 3');
  r := public.get_exercise_explanation(v_ex);
  assert not (r->>'available')::boolean and (r->>'wrong_attempts')::int = 3 and not (r->>'last_hint_opened')::boolean, '3 misses but hint 3 closed';
  perform public.get_exercise_hint(v_ex, 3);
  r := public.get_exercise_explanation(v_ex);
  assert (r->>'available')::boolean and length(r->>'body') > 20, '3 misses + hint 3: explanation open';
  -- Solving opens it right away (another exercise, no hints used).
  perform test.solve_mission('sql-select-m1');
  assert (public.get_exercise_explanation('sql-select-m1-e3')->>'available')::boolean, 'solved: explanation open';
  -- A correct SQL answer now returns its explanation too.
  r := public.submit_exercise('sql-select-m1-e3', (select fingerprint from private.exercise_keys where exercise_id = 'sql-select-m1-e3' limit 1), 'review');
  assert length(r->>'explanation') > 20, 'SQL explanation after a correct answer';

  -- Common errors: a known wrong answer gets its message, anything else null.
  assert public.get_common_error('sql-select-m1-e1',
    (select fingerprint from private.exercise_common_errors where exercise_id = 'sql-select-m1-e1' limit 1)) like '%SELECT *%', 'known wrong answer';
  assert public.get_common_error('sql-select-m1-e1', 'nothing-like-this') is null, 'unknown wrong answer: no guess';
  assert public.get_common_error('sql-join-m1-e1', 'x') is null, 'locked stage: nothing';

  -- Public metadata for the diagnosis; hints and errors stay private.
  assert (select expected_row_count from public.exercises where id = 'sql-select-m1-e1') > 0, 'row count published';
  assert not has_table_privilege('authenticated', 'private.exercise_hints', 'select'), 'hints are private';
  assert has_table_privilege('authenticated', 'public.hint_uses', 'select')
     and not has_table_privilege('authenticated', 'public.hint_uses', 'insert'), 'hint uses are read-only';
  raise notice '✓ hints, commented solution and common errors';
end $$;

-- ---------------------------------------------------------------------------
-- Mastery, Grimório by skill, Memory bosses and gates (Etapa 6)
-- ---------------------------------------------------------------------------
insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-00000000000f', 'f@example.com', '{}');
select test.act_as('00000000-0000-0000-0000-00000000000f');
do $$
declare
  v_uid uuid := auth.uid(); r jsonb; v_today date; v_card text; v_variant text; v_battle jsonb; v_id uuid; v_ex text; v_xp int;
begin
  v_today := private.today(v_uid);
  -- Mastery: a stage in progress, then completed, then spaced successes, then a review miss.
  assert private.stage_mastery(v_uid, 'sql-select')->>'state' = 'em_andamento', 'in progress';
  perform test.clear_stage('sql-select');
  assert private.stage_mastery(v_uid, 'sql-select')->>'state' = 'concluido', 'completed: concluído';
  update public.mission_attempts set created_at = now() - interval '8 days'
  where user_id = v_uid and exercise_id in ('sql-select-m1-e1', 'sql-select-m1-e2', 'sql-select-m1-e3');
  insert into public.mission_attempts (user_id, exercise_id, mission_id, query, correct, is_review)
  select v_uid, id, mission_id, 'again', true, true from public.exercises where id in ('sql-select-m1-e1', 'sql-select-m1-e2', 'sql-select-m1-e3');
  assert private.stage_mastery(v_uid, 'sql-select')->>'state' = 'dominado', 'spaced successes: dominado';
  insert into public.mission_attempts (user_id, exercise_id, mission_id, query, correct, is_review)
  select v_uid, id, mission_id, 'miss', false, true from public.exercises where id = 'sql-select-m2-e1';
  assert private.stage_mastery(v_uid, 'sql-select')->>'state' = 'em_consolidacao', 'recent review miss: em consolidação';
  r := public.get_mastery();
  assert jsonb_array_length(r->'skills') > 0 and exists (select 1 from jsonb_array_elements(r->'stages') st where st->>'state' = 'em_consolidacao'), 'get_mastery';

  -- Grimório by skill: a due card can be answered with its variant of the day, nothing else.
  update public.user_reviews set due_on = v_today where user_id = v_uid;
  r := public.get_review_queue(100);
  select c->>'exercise_id', c->>'variant_id' into v_card, v_variant
  from jsonb_array_elements(r->'cards') c where c->>'variant_id' is not null limit 1;
  assert v_variant is not null and v_variant <> v_card, 'a card offers another exercise of the same skill';
  assert (select skill_tags[1] from public.exercises where id = v_card) = (select skill_tags[1] from public.exercises where id = v_variant), 'same main skill';
  begin
    perform public.submit_review_as(v_card, 'sql-join-m1-e1', 'x', 'q');
    raise exception 'unrelated exercise should be refused';
  exception when raise_exception then if sqlerrm not like 'Este exercício não é a variação%' then raise; end if;
  end;
  r := public.submit_review_as(v_card, v_variant, (select fingerprint from private.exercise_keys where exercise_id = v_variant limit 1), 'variant');
  assert (r->>'correct')::boolean and (r->>'box')::int = 2, 'variant answer moves the card up';

  -- Memory boss of the day: needs 3 completed stages, one per day, pays once.
  begin
    perform public.start_memory_battle();
    raise exception 'one completed stage is not enough';
  exception when raise_exception then if sqlerrm not like 'Conclua mais fases%' then raise; end if;
  end;
  perform test.clear_stage('sql-filters');
  perform test.clear_stage('sql-order-by');
  v_battle := public.start_memory_battle();
  assert cardinality(array(select jsonb_array_elements_text(v_battle->'exercise_ids'))) = 3, '3 challenges';
  assert public.start_memory_battle()->>'id' = v_battle->>'id', 'same battle all day';
  v_id := (v_battle->>'id')::uuid;
  r := public.submit_memory_answer(v_id, v_battle->'exercise_ids'->>0, 'wrong', 'q');
  assert not (r->>'correct')::boolean and (r->'battle'->>'hp')::int = 100, 'a miss deals no damage and costs nothing';
  v_xp := (select xp_total from public.profiles where id = v_uid);
  for v_ex in select jsonb_array_elements_text(v_battle->'exercise_ids') loop
    r := public.submit_memory_answer(v_id, v_ex, (select fingerprint from private.exercise_keys where exercise_id = v_ex limit 1), 'q');
  end loop;
  assert (r->'battle'->>'defeated_at') is not null and (r->'battle'->>'hp')::int = 0 and test.has_event(r->'events', 'memory_defeated'), 'memory boss defeated';
  assert (select xp_total from public.profiles where id = v_uid) >= v_xp + 60, 'memory boss reward';
  begin
    perform public.submit_memory_answer(v_id, v_ex, 'any', 'q');
    raise exception 'a won battle cannot be farmed';
  exception when raise_exception then if sqlerrm not like 'Este desafio já foi vencido%' then raise; end if;
  end;

  -- Memory Gate: the first intermediate stage waits for it (only for stages opened from now on).
  perform test.clear_stage(s.id) from public.campaign_stages s
  where s.campaign_id = 'sql-kingdom' and s.tier = 'inicial' and s.id not in ('sql-select', 'sql-filters', 'sql-order-by')
    and s.position < (select position from public.campaign_stages where id = 'sql-join')
    order by s.position;
  assert exists (select 1 from public.user_stage_progress where user_id = v_uid and stage_id = 'sql-join'), 'sql-join open';
  assert private.gate_required(v_uid, 'sql-join'), 'gate stands';
  begin
    perform public.submit_exercise('sql-join-m1-e1', 'x', 'q');
    raise exception 'missions behind a gate should wait';
  exception when raise_exception then if sqlerrm not like 'Vença o Portão da Memória%' then raise; end if;
  end;
  v_battle := public.start_memory_gate('sql-join');
  v_id := (v_battle->>'id')::uuid;
  assert cardinality(array(select jsonb_array_elements_text(v_battle->'exercise_ids'))) = 4, 'gate: 4 challenges';
  assert not exists (select 1 from jsonb_array_elements_text(v_battle->'exercise_ids') e(id)
                     join public.exercises x on x.id = e.id join public.missions m on m.id = x.mission_id
                     join public.campaign_stages s on s.id = m.stage_id where s.tier <> 'inicial'), 'gate draws from the previous tier';
  -- Hints are allowed in a Memory battle.
  perform public.get_exercise_hint(v_battle->'exercise_ids'->>0, 1);
  for v_ex in select jsonb_array_elements_text(v_battle->'exercise_ids') loop
    r := public.submit_memory_answer(v_id, v_ex, (select fingerprint from private.exercise_keys where exercise_id = v_ex limit 1), 'q');
  end loop;
  assert not private.gate_required(v_uid, 'sql-join'), 'gate passed';
  r := public.submit_exercise('sql-join-m1-e1', (select fingerprint from private.exercise_keys where exercise_id = 'sql-join-m1-e1' limit 1), 'q');
  assert (r->>'correct')::boolean, 'missions open after the gate';
  begin
    perform public.start_memory_gate('sql-select');
    raise exception 'the first stage has no gate';
  exception when raise_exception then if sqlerrm not like 'Esta fase não tem Portão%' then raise; end if;
  end;
end $$;

do $$
declare v_uid uuid := auth.uid(); r jsonb;
begin
  r := public.get_adventure_center();
  assert r ? 'reviews_due' and r ? 'memory' and r ? 'gates' and r ? 'consolidating' and (r->'expeditions'->>'quick')::int = 10, 'adventure center';
  assert exists (select 1 from jsonb_array_elements(r->'gates') g where g->>'stage_id' = 'sql-join' and not (g->>'required')::boolean), 'gate listed as passed';

  -- A stage added before ones the player already holds opens as reinforcement; one ahead of them does not.
  insert into public.campaign_stages (id, campaign_id, position, name, subtitle, description, narrative, art_key, xp_reward, coin_reward, exam_pass_score, is_published, tier)
  select 'test-before', campaign_id, 0, name, subtitle, description, narrative, art_key, xp_reward, coin_reward, exam_pass_score, true, tier
  from public.campaign_stages where id = 'sql-select';
  insert into public.campaign_stages (id, campaign_id, position, name, subtitle, description, narrative, art_key, xp_reward, coin_reward, exam_pass_score, is_published, tier)
  select 'test-ahead', campaign_id, 9000, name, subtitle, description, narrative, art_key, xp_reward, coin_reward, exam_pass_score, true, tier
  from public.campaign_stages where id = 'sql-select';
  perform private.open_inserted_stages();
  assert exists (select 1 from public.user_stage_progress where user_id = v_uid and stage_id = 'test-before' and status = 'available'), 'earlier new stage opens';
  assert not exists (select 1 from public.user_stage_progress where user_id = v_uid and stage_id = 'test-ahead'), 'stage ahead stays locked';
  assert not exists (select 1 from public.user_stage_progress p where p.stage_id = 'test-before' and p.user_id = '00000000-0000-0000-0000-00000000000b'
                     and not exists (select 1 from public.user_stage_progress q where q.user_id = p.user_id and q.stage_id <> 'test-before')), 'only players with progress';
  delete from public.user_stage_progress where stage_id in ('test-before', 'test-ahead');
  delete from public.campaign_stages where id in ('test-before', 'test-ahead');
  raise notice '✓ mastery, review by skill, memory bosses and gates, inserted stages';
end $$;

-- ---------------------------------------------------------------------------
-- Masmorras (Etapa 8): torches, rooms, first-clear reward, daily loot, retreat
-- ---------------------------------------------------------------------------
do $$
declare
  v_uid uuid := auth.uid(); r jsonb; v_run jsonb; v_id uuid; v_ex text; v_ids text[];
  v_xp int; v_coins int; v_missions int; v_attempts_ok int; v_log int; v_day date;
begin
  assert (select count(*) from public.dungeons) = 2, 'two dungeons';
  assert not exists (select 1 from public.dungeons d, jsonb_array_elements(d.rooms) r where d.id in ('catacumbas-do-esquema', 'labirinto-dos-tres-reinos')
                     group by d.id having count(*) <> 6), 'six rooms each';

  update public.profiles set level = 4 where id = v_uid;
  begin perform public.start_dungeon('catacumbas-do-esquema'); assert false, 'level gate';
  exception when others then assert sqlerrm like '%nível 5%', 'level gate message: ' || sqlerrm; end;
  update public.profiles set level = 20 where id = v_uid;
  assert (select (d->>'locked')::boolean from jsonb_array_elements(public.get_dungeons()) d where d->>'id' = 'labirinto-dos-tres-reinos') = false, 'level 20 opens the labyrinth';

  select count(*) into v_missions from public.user_missions where user_id = v_uid;
  select xp_total, coins into v_xp, v_coins from public.profiles where id = v_uid;

  v_run := public.start_dungeon('catacumbas-do-esquema');
  v_id := (v_run->>'id')::uuid;
  v_ids := array(select jsonb_array_elements_text(v_run->'exercise_ids'));
  assert cardinality(v_ids) = 6 and (select count(distinct x) from unnest(v_ids) x) = 6, 'six distinct exercises (4 rooms + boss x2)';
  assert (v_run->>'torches')::int = 3 and (v_run->>'room')::int = 0, 'three torches, first room';
  assert (public.start_dungeon('catacumbas-do-esquema')->>'id')::uuid = v_id, 'starting again returns the same run';
  perform public.get_exercise_hint(v_ids[1], 1);

  -- A monster room forgives; a later room is closed; a trap costs a torch.
  r := public.submit_dungeon_answer(v_id, v_ids[1], 'wrong', 'q');
  assert not (r->>'correct')::boolean and (r->'run'->>'torches')::int = 3, 'monster room: a mistake costs nothing';
  begin perform public.submit_dungeon_answer(v_id, v_ids[3], (select fingerprint from private.exercise_keys where exercise_id = v_ids[3] limit 1), 'q'); assert false, 'closed room';
  exception when others then assert sqlerrm like '%não é da sala atual%', 'closed room: ' || sqlerrm; end;
  r := public.submit_dungeon_answer(v_id, v_ids[1], (select fingerprint from private.exercise_keys where exercise_id = v_ids[1] limit 1), 'q');
  assert (r->>'correct')::boolean and (r->'run'->>'room')::int = 1, 'monster down, trap next';
  r := public.submit_dungeon_answer(v_id, v_ids[2], 'wrong', 'q');
  assert (r->'run'->>'torches')::int = 2, 'trap: a mistake burns a torch';
  r := public.submit_dungeon_answer(v_id, v_ids[2], (select fingerprint from private.exercise_keys where exercise_id = v_ids[2] limit 1), 'q');
  assert (r->'run'->>'room')::int = 3, 'the chest room does not block: next is room 3';
  for i in 3..6 loop
    r := public.submit_dungeon_answer(v_id, v_ids[i], (select fingerprint from private.exercise_keys where exercise_id = v_ids[i] limit 1), 'q');
  end loop;
  assert r->'run'->>'status' = 'cleared', 'cleared';
  assert (r->'run'->>'paid_xp')::int = 150 and (r->'run'->>'paid_coins')::int = 60 + 15, 'first clear pays XP and coins, chest included';
  assert (r->'run'->>'looted')::boolean, 'the first clear of the day rolls loot';
  assert exists (select 1 from public.user_loot where user_id = v_uid and source_kind = 'dungeon_1' and source_id like 'catacumbas-do-esquema:%'), 'loot rolled';
  assert (select xp_total from public.profiles where id = v_uid) >= v_xp + 150, 'XP paid';
  assert (select count(*) from public.user_missions where user_id = v_uid) = v_missions, 'mission progress untouched';

  -- Second clear the same day: nothing is paid and no new loot roll.
  v_run := public.start_dungeon('catacumbas-do-esquema');
  v_id := (v_run->>'id')::uuid;
  for v_ex in select jsonb_array_elements_text(v_run->'exercise_ids') loop
    r := public.submit_dungeon_answer(v_id, v_ex, (select fingerprint from private.exercise_keys where exercise_id = v_ex limit 1), 'q');
  end loop;
  assert r->'run'->>'status' = 'cleared' and (r->'run'->>'paid_coins')::int = 0 and not (r->'run'->>'looted')::boolean, 'repeat clear: no pay, no second roll';
  assert (select count(*) from public.user_loot where user_id = v_uid and source_kind = 'dungeon_1') = 1, 'one roll per dungeon per day';

  -- Next day: loot again, still no coins or XP.
  update public.dungeon_runs set run_day = run_day - 1 where user_id = v_uid and looted;
  update public.user_loot set source_id = 'catacumbas-do-esquema:' || (private.today(v_uid) - 1)::text where user_id = v_uid and source_kind = 'dungeon_1';
  v_run := public.start_dungeon('catacumbas-do-esquema');
  v_id := (v_run->>'id')::uuid;
  for v_ex in select jsonb_array_elements_text(v_run->'exercise_ids') loop
    r := public.submit_dungeon_answer(v_id, v_ex, (select fingerprint from private.exercise_keys where exercise_id = v_ex limit 1), 'q');
  end loop;
  assert (r->'run'->>'looted')::boolean and (r->'run'->>'paid_coins')::int = 0, 'next day: a new roll, no new coins';
  assert (select count(*) from public.user_loot where user_id = v_uid and source_kind = 'dungeon_1') = 2, 'two days, two rolls';

  -- Running out of torches only ends the run.
  select xp_total, coins into v_xp, v_coins from public.profiles where id = v_uid;
  select count(*) into v_attempts_ok from public.user_stage_progress where user_id = v_uid and status = 'completed';
  v_run := public.start_dungeon('catacumbas-do-esquema');
  v_id := (v_run->>'id')::uuid;
  v_ids := array(select jsonb_array_elements_text(v_run->'exercise_ids'));
  r := public.submit_dungeon_answer(v_id, v_ids[1], (select fingerprint from private.exercise_keys where exercise_id = v_ids[1] limit 1), 'q');
  for i in 1..3 loop r := public.submit_dungeon_answer(v_id, v_ids[2], 'wrong', 'q'); end loop;
  assert r->'run'->>'status' = 'retreated' and (r->'run'->>'torches')::int = 0, 'three mistakes in a trap: retreat';
  assert (select xp_total from public.profiles where id = v_uid) = v_xp and (select coins from public.profiles where id = v_uid) = v_coins, 'a retreat costs no XP or coins';
  assert (select count(*) from public.user_stage_progress where user_id = v_uid and status = 'completed') = v_attempts_ok, 'a retreat costs no progress';
  begin perform public.submit_dungeon_answer(v_id, v_ids[2], 'x', 'q'); assert false, 'finished run';
  exception when others then assert sqlerrm like '%já terminou%', 'finished run: ' || sqlerrm; end;
  v_run := public.start_dungeon('catacumbas-do-esquema');
  assert v_run->>'status' = 'active' and (v_run->>'id')::uuid <> v_id, 'a new run can start right after a retreat';

  -- The labyrinth opens at level 20 and draws 6 exercises too.
  update public.profiles set level = 20 where id = v_uid;
  v_run := public.start_dungeon('labirinto-dos-tres-reinos');
  assert jsonb_array_length(v_run->'exercise_ids') = 6, 'labyrinth: 6 exercises';
  assert jsonb_array_length(public.get_dungeons()) = 2, 'list';
  raise notice '✓ masmorras: torches, rooms, first-clear reward, daily loot, retreat without loss';
end $$;

-- ---------------------------------------------------------------------------
-- Personagem: equipment, shop rules, deterministic loot and the coin economy (Etapa 7)
-- ---------------------------------------------------------------------------
do $$
declare
  n_items int; n_shop int; n_loot int; r record;
  e_first int; e_all int; shop_total int; v_legend int; v_cfg_ce int; v_cfg_cm int; v_cfg_cx int;
begin
  -- The catalogue: 6 slots x 16 pieces; 6 per slot in the shop, 10 only as loot.
  select count(*), count(*) filter (where obtain = 'shop'), count(*) filter (where obtain = 'loot')
  into n_items, n_shop, n_loot from public.inventory_items where slot is not null;
  assert n_items = 96 and n_shop = 36 and n_loot = 60, 'catalogue: 96 pieces, 36 shop, 60 loot';
  assert not exists (select 1 from (select slot from public.inventory_items where slot is not null group by slot having count(*) <> 16) x), '16 per slot';
  assert not exists (select 1 from public.inventory_items where obtain = 'loot' and price_coins is not null), 'loot is never sold';
  assert not exists (select 1 from public.inventory_items where obtain = 'shop' and slot is not null and price_coins is null), 'every shop piece has a price';
  assert (select count(*) from public.inventory_items where slot is not null and not unique_item) = 0, 'equipment is unique';
  assert (select array_agg(distinct price_coins order by price_coins) from public.inventory_items where obtain = 'shop' and slot is not null) = array[150, 400, 900, 2000], 'prices by rarity';
  assert (select count(*) from public.inventory_items where slot is null and effect->>'kind' in ('streak_shield', 'hint_token', 'xp_boost')) = 3, 'consumables untouched';

  -- Coin economy, measured from the content (spec 20.2). Level-up coins come on top.
  select max(value) filter (where key = 'coins_exercise'), max(value) filter (where key = 'coins_mission'), max(value) filter (where key = 'coins_exam_pass')
  into v_cfg_ce, v_cfg_cm, v_cfg_cx from public.game_config;
  create temp table sim_stage on commit drop as
  select s.id, s.campaign_id,
         (select count(*) from public.exercises e join public.missions m on m.id = e.mission_id
          where m.stage_id = s.id and e.archived_at is null and m.archived_at is null) * v_cfg_ce
       + (select count(*) from public.missions m where m.stage_id = s.id and m.archived_at is null) * v_cfg_cm
       + v_cfg_cx + s.coin_reward
       + coalesce((select sum(b.coin_reward) from public.bosses b where b.stage_id = s.id and b.archived_at is null), 0) as coins
  from public.campaign_stages s join public.campaigns c on c.id = s.campaign_id where s.is_published;
  select coins into e_first from sim_stage where id = 'sql-select';
  select sum(coins) into e_all from sim_stage;
  select sum(price_coins) into shop_total from public.inventory_items where obtain = 'shop' and slot is not null;
  select price_coins into v_legend from public.inventory_items where obtain = 'shop' and rarity = 'legendary' limit 1;
  raise notice 'economy: first stage pays % coins, the whole game % coins, the whole shop costs % (legendary %)', e_first, e_all, shop_total, v_legend;
  for r in
    select campaign_id as campaign, count(*) as stages, sum(coins) as total from sim_stage
    where campaign_id in ('sql-kingdom', 'python-forest', 'powerbi-city') group by campaign_id order by campaign_id
  loop
    raise notice 'economy: % pays % coins over % stages', r.campaign, r.total, r.stages;
  end loop;
  assert e_first >= 150, 'the first stage already pays for a common piece';
  assert e_first < 400, 'the first stage does not pay for a rare piece';
  assert e_all >= 0.6 * shop_total, 'the whole game pays most of the shop: nothing is out of reach';
  assert e_all <= 2 * shop_total, 'the whole game does not pay twice the shop: it stays relevant';
  assert v_legend between 0.05 * e_all and 0.25 * e_all, 'a legendary piece is a real goal (5% to 25% of the whole game)';
end $$;

insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-000000000010', 'g@example.com', '{}');
select test.act_as('00000000-0000-0000-0000-000000000010');
do $$
declare
  v_uid uuid := auth.uid(); r jsonb; v_coins int; v_n int; v_drops int; v_rare int; v_epic int; v_legend int; v_dupe int; v_sum int; v_first text;
  v_seen jsonb;
begin
  -- Shop: price charged once, level gates, unique pieces.
  update public.profiles set coins = 1000 where id = v_uid;
  r := public.buy_item('arma-lamina-estudante');
  assert (select coins from public.profiles where id = v_uid) = 850, 'charged once';
  begin perform public.buy_item('arma-lamina-estudante'); assert false, 'a unique piece cannot be bought twice';
  exception when others then assert sqlerrm like '%já possui%', 'second purchase refused: ' || sqlerrm; end;
  assert (select coins from public.profiles where id = v_uid) = 850, 'refused purchase charges nothing';
  assert (select quantity from public.user_inventory where user_id = v_uid and item_id = 'arma-lamina-estudante') = 1, 'one piece';
  begin perform public.buy_item('arma-cajado-select'); assert false, 'a rare piece is locked at level 1';
  exception when others then assert sqlerrm like '%nível 10%', 'level gate: ' || sqlerrm; end;
  begin perform public.buy_item('arma-adaga-where'); assert false, 'loot is not for sale';
  exception when others then assert sqlerrm like '%indisponível%', 'loot not sold: ' || sqlerrm; end;
  update public.profiles set level = 10 where id = v_uid;
  perform public.buy_item('arma-cajado-select');
  assert (select coins from public.profiles where id = v_uid) = 450, 'rare bought at level 10';
  update public.profiles set coins = 100 where id = v_uid;
  begin perform public.buy_item('armadura-tunica-aprendiz'); assert false, 'not enough coins';
  exception when others then assert sqlerrm like '%insuficientes%', 'balance never goes negative: ' || sqlerrm; end;
  assert (select coins from public.profiles where id = v_uid) = 100, 'failed purchase keeps the balance';

  -- Equip and unequip.
  begin perform public.equip_item('arma-espada-join'); assert false, 'cannot equip what you do not own';
  exception when others then assert sqlerrm like '%não possui%', 'not owned: ' || sqlerrm; end;
  begin perform public.equip_item('streak-shield'); assert false, 'a consumable is not equipment';
  exception when others then assert sqlerrm like '%não é um equipamento%', 'consumable: ' || sqlerrm; end;
  perform public.equip_item('arma-lamina-estudante');
  perform public.equip_item('arma-cajado-select');
  assert (select item_id from public.user_equipment where user_id = v_uid and slot = 'arma') = 'arma-cajado-select', 'one piece per slot: the new one replaces the old';
  assert (select count(*) from public.user_equipment where user_id = v_uid) = 1, 'a single slot is filled';
  perform public.unequip_item('arma');
  assert not exists (select 1 from public.user_equipment where user_id = v_uid), 'unequipped';

  -- Loot is deterministic: the same event never rolls twice.
  perform private.grant_loot(v_uid, 'nightmare', 'boss-x');
  select item_id into v_first from public.user_loot where user_id = v_uid and source_id = 'boss-x';
  assert v_first is not null, 'a Nightmare always drops';
  update public.user_loot set item_id = null where user_id = v_uid and source_id = 'boss-x';
  perform private.grant_loot(v_uid, 'nightmare', 'boss-x');
  assert (select count(*) from public.user_loot where user_id = v_uid and source_id = 'boss-x') = 1, 'one row per event';
  assert (select item_id from public.user_loot where user_id = v_uid and source_id = 'boss-x') is null, 'repeating the event does not roll again';
  update public.user_loot set item_id = v_first where user_id = v_uid and source_id = 'boss-x';
  v_seen := public.get_new_loot();
  assert jsonb_array_length(v_seen) = 1 and v_seen->0->>'item_id' = v_first, 'the drop is announced once';
  assert jsonb_array_length(public.get_new_loot()) = 0, 'and then it is marked as seen';

  -- A boss defeat hangs the roll on the event; undoing and redoing it does not roll again.
  insert into public.user_bosses (user_id, boss_id, hp) select v_uid, id, 1 from public.bosses where requires_boss_id is null limit 1 returning boss_id into v_first;
  update public.user_bosses set defeated_at = now(), hp = 0 where user_id = v_uid and boss_id = v_first;
  assert (select count(*) from public.user_loot where user_id = v_uid and source_kind = 'boss' and source_id = v_first) = 1, 'defeating a boss rolls its loot';
  update public.user_bosses set defeated_at = null where user_id = v_uid and boss_id = v_first;
  update public.user_bosses set defeated_at = now() where user_id = v_uid and boss_id = v_first;
  assert (select count(*) from public.user_loot where user_id = v_uid and source_kind = 'boss' and source_id = v_first) = 1, 'a repeated defeat does not roll again';

  -- Distribution over many events: chances and rarities follow the table.
  for i in 1..2000 loop perform private.grant_loot(v_uid, 'boss', 'sim-' || i); end loop;
  select count(*) filter (where item_id is not null),
         count(*) filter (where i.rarity = 'rare'), count(*) filter (where i.rarity = 'epic'), count(*) filter (where i.rarity = 'legendary')
  into v_drops, v_rare, v_epic, v_legend
  from public.user_loot l left join public.inventory_items i on i.id = l.item_id where l.user_id = v_uid and l.source_id like 'sim-%';
  raise notice 'loot: 2000 boss events -> % drops (% rare, % epic, % legendary)', v_drops, v_rare, v_epic, v_legend;
  assert v_drops between 600 and 800, 'boss drop chance is about 35%';
  assert v_rare between 0.62 * v_drops and 0.78 * v_drops, 'about 70% of drops are rare';
  assert v_epic between 0.18 * v_drops and 0.32 * v_drops, 'about 25% are epic';
  assert v_legend between 0.01 * v_drops and 0.10 * v_drops, 'about 5% are legendary';
  -- Repeated pieces are paid in coins, never held twice.
  assert (select count(*) from public.user_inventory ui join public.inventory_items i on i.id = ui.item_id
          where ui.user_id = v_uid and i.slot is not null and ui.quantity > 1) = 0, 'unique pieces are never duplicated';
  select count(*) filter (where duplicate_coins > 0), coalesce(sum(duplicate_coins), 0) into v_dupe, v_sum from public.user_loot where user_id = v_uid;
  assert v_dupe > 0 and (select count(*) from public.coin_transactions where user_id = v_uid and source_type = 'loot') = v_dupe, 'every repeated piece pays coins once';
  assert (select coins from public.profiles where id = v_uid) = 100 + v_sum, 'the repeats are in the balance';
  raise notice '✓ personagem: catalogue, shop rules, equip, deterministic loot, coin economy';
end $$;

-- Player B is untouched by everything above.
select test.act_as(:'B');
do $$
begin
  assert (select xp_total from public.profiles where id = auth.uid()) = 0, 'B has no XP';
  assert (select count(*) from public.user_stage_progress where user_id = auth.uid() and status <> 'available') = 0, 'B only has open first stages';
  raise notice '✓ players are isolated';
end $$;

drop schema test cascade;
