-- DataQuest · Migration 0016 · Radar de vagas
--
-- A light market radar: the player saves real job postings and marks which
-- competencies each one asks for (required or nice to have). The page compares
-- that with what the player already practises in the game (mission_attempts by
-- skill, through get_mastery) and logs as external study (study_sessions).
--
-- * job_postings: one row per posting, owned by the player. The competencies
--   are ids of the catalogue in content/radar.ts (code, not a table), so the
--   catalogue can grow without a migration. Unknown ids are kept and shown as
--   they are, never dropped.
-- * Nothing else changes: no game rule, reward or progress reads this table.

create table if not exists public.job_postings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  company text not null check (length(btrim(company)) between 1 and 120),
  title text not null check (length(btrim(title)) between 1 and 160),
  url text check (url is null or length(url) <= 2000),
  seniority text not null default 'desconhecida'
    check (seniority in ('estagio', 'junior', 'pleno', 'senior', 'desconhecida')),
  work_mode text not null default 'desconhecido'
    check (work_mode in ('remoto', 'hibrido', 'presencial', 'desconhecido')),
  required text[] not null default '{}',
  nice text[] not null default '{}',
  other_requirements text check (other_requirements is null or length(other_requirements) <= 2000),
  status text not null default 'salva'
    check (status in ('salva', 'vou_aplicar', 'aplicada', 'entrevista', 'encerrada', 'descartada')),
  notes text check (notes is null or length(notes) <= 4000),
  found_on date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A competency is either required or nice to have in one posting, not both.
  constraint job_postings_required_nice_disjoint check (not (required && nice))
);

create index if not exists job_postings_user_found on public.job_postings (user_id, found_on desc);

create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists job_postings_touch on public.job_postings;
create trigger job_postings_touch before update on public.job_postings
  for each row execute function private.touch_updated_at();

-- Player-managed data: full CRUD on own rows, like projects and career_tasks.
alter table public.job_postings enable row level security;
grant select, insert, update, delete on public.job_postings to authenticated;
drop policy if exists "owner can read" on public.job_postings;
drop policy if exists "owner can insert" on public.job_postings;
drop policy if exists "owner can update" on public.job_postings;
drop policy if exists "owner can delete" on public.job_postings;
create policy "owner can read" on public.job_postings for select to authenticated using (user_id = (select auth.uid()));
create policy "owner can insert" on public.job_postings for insert to authenticated with check (user_id = (select auth.uid()));
create policy "owner can update" on public.job_postings for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owner can delete" on public.job_postings for delete to authenticated using (user_id = (select auth.uid()));
