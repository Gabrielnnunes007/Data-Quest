-- Upgrade test, part 2: after the new migrations and the seed parts (run twice).
\set ON_ERROR_STOP 1
do $$
declare s record;
begin
  for s in select * from test.snapshot loop
    assert (select xp_total from public.profiles where id = s.user_id) = s.xp_total, 'XP kept';
    assert (select coins from public.profiles where id = s.user_id) = s.coins, 'coins kept';
    assert (select count(*) from public.user_missions where user_id = s.user_id) = s.missions, 'missions kept';
    assert (select count(*) from public.mission_attempts where user_id = s.user_id) = s.attempts, 'attempts kept';
    assert (select count(*) from public.xp_transactions where user_id = s.user_id) = s.xp_rows, 'no XP paid by the upgrade';
    assert (select current_streak from public.streaks where user_id = s.user_id) is not distinct from s.streak, 'streak kept';
    assert (select best_streak from public.streaks where user_id = s.user_id) >= coalesce(s.best_streak, 0), 'best streak never goes down';
    assert (select count(*) from public.daily_goals where user_id = s.user_id and minimum_met) = s.valid_days, 'studied days kept';
  end loop;

  -- The bonus missions no longer block: the exam opened for player 1.
  assert (select status from public.user_stage_progress
          where user_id = '00000000-0000-0000-0000-0000000000a1' and stage_id = 'sql-select') = 'exam', 'sql-select exam opened';
  assert (select status from public.user_stage_progress
          where user_id = '00000000-0000-0000-0000-0000000000a1' and stage_id = 'py-basics') = 'exam', 'py-basics exam opened';
  assert (select status from public.user_stage_progress
          where user_id = '00000000-0000-0000-0000-0000000000a2' and stage_id = 'sql-select') = 'exam', 'player 2 unchanged';

  -- Nothing was archived and the content counts match /content.
  assert not exists (select 1 from public.exercises where archived_at is not null), 'no exercise archived';
  assert not exists (select 1 from public.missions where archived_at is not null), 'no mission archived';
  assert (select count(*) from public.missions where is_optional) = 22, '2 bonus missions in each of the 11 initial stages';
  assert (select count(*) from public.campaign_stages where tier is not null) = 54, '54 stages with a tier (22 SQL, 19 Python, 13 Power BI)';
  assert (select value from public.game_config where key = 'exam_retry_cooldown_seconds') = 0, 'no exam cooldown';
  assert (select value from public.game_config where key = 'exam_questions_per_attempt') = 5, '5 questions per attempt';
  raise notice '✓ upgrade kept every player''s progress and opened the exams';
end $$;
drop schema test cascade;
