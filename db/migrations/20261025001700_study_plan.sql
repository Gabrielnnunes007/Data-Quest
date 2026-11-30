-- DataQuest · Migration 0017 · Plano do dia
--
-- The player's daily study plan: minutes per block (Grimório, Desafio Diário,
-- inglês, campanha, simulado) for weekdays and for weekends. The Início shows
-- it as "Plano de hoje" and fills each block with the minutes the app already
-- measures (study_minutes), so nothing is ticked by hand.
--
-- * study_plans: one row per player. Without a row the app uses its default
--   plan, so this table only stores a player's own changes.
-- * Blocks are validated here: known keys only, 0 to 240 minutes each.
-- * Nothing else changes: no rule, reward or progress reads this table.

create table if not exists public.study_plans (
  user_id uuid primary key default app.uid() references neon_auth."user"(id) on delete cascade,
  weekday jsonb not null,
  weekend jsonb not null,
  updated_at timestamptz not null default now()
);

-- A plan is an object {block: minutes} with known blocks and sane minutes.
create or replace function private.valid_study_plan(p jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select jsonb_typeof(p) = 'object'
     and not exists (
       select 1 from jsonb_each(p) e
       where e.key not in ('review', 'daily', 'english', 'campaign', 'mock')
          or jsonb_typeof(e.value) <> 'number'
          or (e.value)::numeric not between 0 and 240
          or (e.value)::numeric <> trunc((e.value)::numeric)
     );
$$;

alter table public.study_plans drop constraint if exists study_plans_weekday_valid;
alter table public.study_plans add constraint study_plans_weekday_valid check (private.valid_study_plan(weekday));
alter table public.study_plans drop constraint if exists study_plans_weekend_valid;
alter table public.study_plans add constraint study_plans_weekend_valid check (private.valid_study_plan(weekend));

create or replace function private.touch_study_plan()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists study_plans_touch on public.study_plans;
create trigger study_plans_touch before update on public.study_plans
  for each row execute function private.touch_study_plan();

-- Player-managed data: full CRUD on the own row, like projects and career_tasks.
alter table public.study_plans enable row level security;
-- Supabase grants new tables to anon by default; the plan is only for signed-in players.
revoke all on public.study_plans from anonymous;
grant select, insert, update, delete on public.study_plans to authenticated;
drop policy if exists "owner can read" on public.study_plans;
drop policy if exists "owner can insert" on public.study_plans;
drop policy if exists "owner can update" on public.study_plans;
drop policy if exists "owner can delete" on public.study_plans;
create policy "owner can read" on public.study_plans for select to authenticated using (user_id = (select app.uid()));
create policy "owner can insert" on public.study_plans for insert to authenticated with check (user_id = (select app.uid()));
create policy "owner can update" on public.study_plans for update to authenticated using (user_id = (select app.uid())) with check (user_id = (select app.uid()));
create policy "owner can delete" on public.study_plans for delete to authenticated using (user_id = (select app.uid()));
