-- Upgrade test, part 1: player progress on the previous release.
\set ON_ERROR_STOP 1
create schema if not exists test;
update public.game_config set value = 0 where key in ('boss_attempt_cooldown_seconds', 'exam_retry_cooldown_seconds');

create or replace function test.solve_mission(p_mission text) returns void language plpgsql as $$
declare e record;
begin
  for e in select x.id, (select k.fingerprint from private.exercise_keys k where k.exercise_id = x.id limit 1) as fp
           from public.exercises x where x.mission_id = p_mission order by x.position loop
    perform public.submit_exercise(e.id, e.fp, 'select 1');
  end loop;
end $$;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'midway@example.com'),
  ('00000000-0000-0000-0000-0000000000a2', 'done@example.com');

-- Player 1: the 3 required missions of two initial stages, stuck before the
-- (then required) bonus missions.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select test.solve_mission(m) from unnest(array['sql-select-m1', 'sql-select-m2', 'sql-select-m3',
                                               'py-basics-m1', 'py-basics-m2', 'py-basics-m3']) m;
-- Player 2: every mission of the first SQL stage, exam open.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a2', false);
select test.solve_mission(id) from public.missions where stage_id = 'sql-select' order by position;

create table test.snapshot as
select p.id as user_id, p.xp_total, p.coins,
       (select count(*) from public.user_missions um where um.user_id = p.id) as missions,
       (select count(*) from public.mission_attempts a where a.user_id = p.id) as attempts,
       (select count(*) from public.xp_transactions x where x.user_id = p.id) as xp_rows,
       (select current_streak from public.streaks s where s.user_id = p.id) as streak,
       (select best_streak from public.streaks s where s.user_id = p.id) as best_streak,
       (select count(*) from public.daily_goals g where g.user_id = p.id and g.minimum_met) as valid_days
from public.profiles p;

do $$
begin
  assert (select status from public.user_stage_progress
          where user_id = '00000000-0000-0000-0000-0000000000a1' and stage_id = 'sql-select') = 'available', 'old rules: exam still closed';
  assert (select status from public.user_stage_progress
          where user_id = '00000000-0000-0000-0000-0000000000a2' and stage_id = 'sql-select') = 'exam', 'old rules: exam open';
  raise notice '✓ progress recorded on the old release';
end $$;
