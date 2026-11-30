-- =============================================================================
-- DataQuest · Migration 0011 · New stages in the middle of a track (Etapa 5)
--
-- The expansion adds stages between existing ones. A player who already went
-- past that point must not be blocked or sent back: the new stage simply
-- opens for them as a reinforcement stage. A player who has not reached it
-- meets it in the normal sequence.
--
-- private.open_inserted_stages() opens a published stage with no progress
-- row when the stage before it is completed, or when the player already has
-- any later stage of the same campaign. It only inserts 'available' rows:
-- nothing is closed, moved back or deleted. The seed calls it at the end.
-- =============================================================================

create or replace function private.open_inserted_stages()
returns int language plpgsql set search_path = '' as $$
declare v_opened int;
begin
  with candidates as (
    select p.user_id, s.id as stage_id
    from public.campaign_stages s
    join (select distinct user_id from public.user_stage_progress) p on true
    where s.is_published
      and not exists (select 1 from public.user_stage_progress x where x.user_id = p.user_id and x.stage_id = s.id)
      and (
        -- The stage right before it (by position) is completed.
        exists (
          select 1 from public.user_stage_progress x
          where x.user_id = p.user_id and x.status = 'completed'
            and x.stage_id = (
              select b.id from public.campaign_stages b
              where b.campaign_id = s.campaign_id and b.position < s.position and b.is_published
              order by b.position desc limit 1))
        -- Or the player already holds a later stage of the same campaign.
        or exists (
          select 1 from public.user_stage_progress x
          join public.campaign_stages l on l.id = x.stage_id
          where x.user_id = p.user_id and l.campaign_id = s.campaign_id and l.position > s.position)
      )
  )
  insert into public.user_stage_progress (user_id, stage_id, status)
  select user_id, stage_id, 'available' from candidates
  on conflict do nothing;
  get diagnostics v_opened = row_count;
  return v_opened;
end $$;

revoke all on all functions in schema private from public, anonymous, authenticated;
