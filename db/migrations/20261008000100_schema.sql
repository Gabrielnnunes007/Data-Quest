-- =============================================================================
-- DATA QUEST - schema
-- Content tables are read-only for players. Player tables are readable only
-- by their owner (RLS). Every game-state mutation (XP, coins, unlocks, bosses)
-- goes through SECURITY DEFINER functions in 20261008000200_game_engine.sql,
-- so a player cannot grant themselves XP from the browser.
-- Answer keys and hint texts live in the `private` schema, which is not
-- exposed by the Supabase API.
-- =============================================================================

create extension if not exists pgcrypto;

create schema if not exists private;
revoke all on schema private from public;

-- -----------------------------------------------------------------------------
-- CONTENT
-- -----------------------------------------------------------------------------

create table public.game_config (
  key text primary key,
  value numeric not null,
  description text
);

create table public.titles (
  id text primary key,
  name text not null,
  min_level int not null unique
);

create table public.subjects (
  id text primary key,
  name text not null,
  icon text not null,
  color text not null,
  target_hours int not null default 60,
  sort_order int not null default 0
);

create table public.topics (
  id bigint generated always as identity primary key,
  subject_id text not null references public.subjects on delete cascade,
  name text not null,
  unique (subject_id, name)
);

create table public.campaigns (
  id text primary key,
  subject_id text not null references public.subjects,
  name text not null,
  tagline text not null default '',
  narrative text not null default '',
  is_published boolean not null default false,
  sort_order int not null default 0
);

create table public.datasets (
  id text primary key,
  name text not null,
  description text not null default '',
  setup_sql text not null
);

create table public.campaign_stages (
  id text primary key,
  campaign_id text not null references public.campaigns on delete cascade,
  position int not null,
  name text not null,
  subtitle text not null default '',
  description text not null default '',
  narrative text not null default '',
  art_key text not null default 'gate',
  xp_reward int not null default 0,
  coin_reward int not null default 0,
  exam_pass_score int not null default 4,
  is_published boolean not null default true,
  unique (campaign_id, position)
);

create table public.missions (
  id text primary key,
  stage_id text not null references public.campaign_stages on delete cascade,
  position int not null,
  title text not null,
  briefing text not null default '',
  difficulty text not null default 'easy' check (difficulty in ('easy', 'medium', 'hard')),
  xp_reward int not null default 0,
  coin_reward int not null default 0,
  unique (stage_id, position)
);

create table public.exercises (
  id text primary key,
  mission_id text not null references public.missions on delete cascade,
  position int not null,
  prompt text not null,
  expected_columns text[] not null default '{}',
  ordered boolean not null default false,
  dataset_id text not null references public.datasets,
  difficulty text not null default 'easy' check (difficulty in ('easy', 'medium', 'hard')),
  unique (mission_id, position)
);

create table public.exam_questions (
  id text primary key,
  stage_id text not null references public.campaign_stages on delete cascade,
  position int not null,
  prompt text not null,
  options jsonb not null,
  skill_tag text not null,
  unique (stage_id, position)
);

create table public.bosses (
  id text primary key,
  stage_id text not null unique references public.campaign_stages on delete cascade,
  name text not null,
  epithet text not null default '',
  theme text not null default '',
  description text not null default '',
  lore text not null default '',
  problem text not null,
  art_key text not null,
  dataset_id text not null references public.datasets,
  difficulty text not null default 'medium',
  max_hp int not null default 100,
  xp_reward int not null default 250,
  coin_reward int not null default 100
);

create table public.boss_objectives (
  id text primary key,
  boss_id text not null references public.bosses on delete cascade,
  position int not null,
  label text not null,
  description text not null,
  damage int not null,
  mode text not null check (mode in ('column', 'resultset')),
  key_columns text[] not null default '{}',
  skill_tag text not null,
  recovery_stage_id text references public.campaign_stages,
  unique (boss_id, position)
);

create table public.boss_hint_slots (
  id text primary key,
  boss_id text not null references public.bosses on delete cascade,
  level int not null,
  title text not null,
  cost int not null,
  unique (boss_id, level)
);

create table public.achievements (
  id text primary key,
  name text not null,
  description text not null,
  icon text not null,
  rarity text not null default 'common' check (rarity in ('common', 'rare', 'epic', 'legendary')),
  condition jsonb not null,
  xp_reward int not null default 0,
  coin_reward int not null default 0,
  sort_order int not null default 0
);

create table public.inventory_items (
  id text primary key,
  name text not null,
  description text not null,
  icon text not null,
  price_coins int,
  effect jsonb not null default '{}'
);

create table public.default_rewards (
  id bigint generated always as identity primary key,
  name text not null,
  description text not null default '',
  cost int not null,
  category text not null default 'geral',
  icon text not null default 'gift'
);

-- Answer keys: never exposed through the API.
create table private.exercise_keys (
  exercise_id text primary key references public.exercises on delete cascade,
  fingerprint text not null
);

create table private.exam_answers (
  question_id text primary key references public.exam_questions on delete cascade,
  correct_index int not null,
  explanation text not null default ''
);

create table private.boss_objective_keys (
  objective_id text primary key references public.boss_objectives on delete cascade,
  fingerprint text not null
);

create table private.boss_hints (
  slot_id text primary key references public.boss_hint_slots on delete cascade,
  body text not null
);

-- -----------------------------------------------------------------------------
-- PLAYER DATA
-- -----------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references neon_auth."user"(id) on delete cascade,
  display_name text not null default 'Aventureiro' check (char_length(display_name) between 1 and 40),
  avatar text not null default 'mage',
  timezone text not null default 'America/Sao_Paulo',
  level int not null default 1,
  xp_total int not null default 0 check (xp_total >= 0),
  coins int not null default 0 check (coins >= 0),
  title_id text not null default 'data-apprentice' references public.titles,
  xp_boost_until timestamptz,
  created_at timestamptz not null default now()
);

create table public.streaks (
  user_id uuid primary key references neon_auth."user"(id) on delete cascade,
  current_streak int not null default 0,
  best_streak int not null default 0,
  last_active_date date,
  last_grace_date date,
  shields_used int not null default 0
);

create table public.daily_goals (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  goal_date date not null,
  minutes_done int not null default 0,
  exercises_done int not null default 0,
  minimum_met boolean not null default false,
  primary key (user_id, goal_date)
);

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  subject_id text not null references public.subjects,
  topic text,
  minutes int not null check (minutes >= 0),
  exercises int not null default 0 check (exercises >= 0),
  mode text not null default 'full' check (mode in ('full', 'minimum')),
  notes text,
  session_date date not null,
  xp_awarded int not null default 0,
  coins_awarded int not null default 0,
  created_at timestamptz not null default now()
);

create table public.user_stage_progress (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  stage_id text not null references public.campaign_stages on delete cascade,
  -- available: missions in progress | exam: missions done, exam open
  -- boss: exam passed, boss open      | completed
  status text not null check (status in ('available', 'exam', 'boss', 'completed')),
  unlocked_at timestamptz not null default now(),
  exam_passed_at timestamptz,
  completed_at timestamptz,
  primary key (user_id, stage_id)
);

create table public.user_missions (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  mission_id text not null references public.missions on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, mission_id)
);

create table public.mission_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  exercise_id text not null references public.exercises on delete cascade,
  mission_id text not null references public.missions on delete cascade,
  query text not null,
  correct boolean not null,
  is_review boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.mission_attempts (user_id, exercise_id) where correct;

create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  stage_id text not null references public.campaign_stages on delete cascade,
  score int not null,
  total int not null,
  passed boolean not null,
  review_skills text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.user_bosses (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  boss_id text not null references public.bosses on delete cascade,
  hp int not null,
  solved_objectives text[] not null default '{}',
  attempts int not null default 0,
  misses_in_row int not null default 0,
  defeated_at timestamptz,
  primary key (user_id, boss_id)
);

create table public.boss_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  boss_id text not null references public.bosses on delete cascade,
  query text not null,
  objectives_hit text[] not null default '{}',
  damage int not null default 0,
  hp_after int not null,
  created_at timestamptz not null default now()
);

create table public.user_hints (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  slot_id text not null references public.boss_hint_slots on delete cascade,
  paid_coins int not null default 0,
  used_token boolean not null default false,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, slot_id)
);

create table public.recovery_quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  boss_id text not null references public.bosses on delete cascade,
  objective_id text references public.boss_objectives on delete set null,
  stage_id text not null references public.campaign_stages on delete cascade,
  title text not null,
  description text not null,
  required int not null,
  progress int not null default 0,
  status text not null default 'open' check (status in ('open', 'completed')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table public.user_achievements (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  achievement_id text not null references public.achievements on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default app.uid() references neon_auth."user"(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  description text not null default '',
  cost int not null check (cost between 1 and 100000),
  category text not null default 'geral',
  icon text not null default 'gift',
  image_url text,
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now()
);

create table public.reward_redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  reward_id uuid references public.rewards on delete set null,
  reward_name text not null,
  cost int not null,
  redeemed_at timestamptz not null default now()
);

create table public.xp_transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  amount int not null,
  reason text not null,
  source_type text not null,
  source_id text,
  created_at timestamptz not null default now()
);
create index on public.xp_transactions (user_id, created_at desc);

create table public.coin_transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  amount int not null,
  reason text not null,
  source_type text not null,
  source_id text,
  created_at timestamptz not null default now()
);
create index on public.coin_transactions (user_id, created_at desc);

create table public.user_inventory (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  item_id text not null references public.inventory_items on delete cascade,
  quantity int not null default 0 check (quantity >= 0),
  primary key (user_id, item_id)
);

-- Unified, filterable activity history (one row per meaningful action).
create table public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  occurred_at timestamptz not null default now(),
  activity_date date not null,
  subject_id text references public.subjects,
  topic text,
  kind text not null,
  title text not null,
  minutes int not null default 0,
  exercises int not null default 0,
  xp int not null default 0,
  coins int not null default 0,
  note text
);
create index on public.activity_log (user_id, occurred_at desc);

-- Prepared for Project Realm / Career Realm (V2).
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default app.uid() references neon_auth."user"(id) on delete cascade,
  name text not null,
  description text not null default '',
  dataset text,
  technologies text[] not null default '{}',
  status text not null default 'planning' check (status in ('planning', 'in_progress', 'completed')),
  github_url text,
  started_on date,
  completed_on date,
  rewarded_at timestamptz,
  published_rewarded_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  user_id uuid not null default app.uid() references neon_auth."user"(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  position int not null default 0
);

create table public.career_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default app.uid() references neon_auth."user"(id) on delete cascade,
  category text not null check (category in ('github', 'portfolio', 'curriculo', 'linkedin', 'entrevistas', 'candidaturas', 'networking')),
  title text not null,
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  due_date date,
  notes text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- PRIVILEGES + ROW LEVEL SECURITY
-- -----------------------------------------------------------------------------

-- Start from zero: Supabase grants broad defaults on public tables.
revoke all on all tables in schema public from anonymous, authenticated;
revoke all on all tables in schema private from anonymous, authenticated;

do $$
declare t text;
begin
  -- Content: readable by any signed-in player.
  foreach t in array array[
    'game_config', 'titles', 'subjects', 'topics', 'campaigns', 'datasets',
    'campaign_stages', 'missions', 'exercises', 'exam_questions', 'bosses',
    'boss_objectives', 'boss_hint_slots', 'achievements', 'inventory_items'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy "content is readable" on public.%I for select to authenticated using (true)', t);
  end loop;

  -- Player state: owner can read; writes only through game functions.
  foreach t in array array[
    'streaks', 'daily_goals', 'study_sessions', 'user_stage_progress',
    'user_missions', 'mission_attempts', 'exam_attempts', 'user_bosses',
    'boss_attempts', 'user_hints', 'recovery_quests', 'user_achievements',
    'reward_redemptions', 'xp_transactions', 'coin_transactions',
    'user_inventory', 'activity_log'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy "owner can read" on public.%I for select to authenticated using (user_id = (select app.uid()))', t);
  end loop;

  -- Player-managed data: full CRUD on own rows.
  foreach t in array array['rewards', 'projects', 'project_tasks', 'career_tasks'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "owner can read" on public.%I for select to authenticated using (user_id = (select app.uid()))', t);
    execute format('create policy "owner can insert" on public.%I for insert to authenticated with check (user_id = (select app.uid()))', t);
    execute format('create policy "owner can update" on public.%I for update to authenticated using (user_id = (select app.uid())) with check (user_id = (select app.uid()))', t);
    execute format('create policy "owner can delete" on public.%I for delete to authenticated using (user_id = (select app.uid()))', t);
  end loop;
end $$;

-- default_rewards is only used by the signup trigger.
alter table public.default_rewards enable row level security;

-- Profiles: read own; only cosmetic columns are updatable by the player.
alter table public.profiles enable row level security;
grant select on public.profiles to authenticated;
grant update (display_name, avatar, timezone) on public.profiles to authenticated;
create policy "owner can read" on public.profiles for select to authenticated using (id = (select app.uid()));
create policy "owner can update cosmetics" on public.profiles for update to authenticated
  using (id = (select app.uid())) with check (id = (select app.uid()));

-- Project rewards are granted by functions, never edited by hand.
revoke update on public.projects from authenticated;
grant update (name, description, dataset, technologies, status, github_url, started_on, completed_on)
  on public.projects to authenticated;

-- Prevent tasks from pointing at another user's project.
create policy "task belongs to own project" on public.project_tasks as restrictive for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = (select app.uid())))
  with check (exists (select 1 from public.projects p where p.id = project_id and p.user_id = (select app.uid())));
