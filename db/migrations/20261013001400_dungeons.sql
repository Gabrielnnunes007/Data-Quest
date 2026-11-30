-- =============================================================================
-- DataQuest · Migration 0014 · Masmorras (Etapa 8)
--
-- Two dungeons with real rules, built on the same server-side checking as the
-- Memory battles:
--   * a run draws its exercises from stages the player has already opened;
--   * monster rooms forgive mistakes; trap and boss rooms cost a torch (3 per run);
--   * chests open by themselves when the room before them falls;
--   * running out of torches only ends the run: no progress, XP or coin is lost
--     and a new run can start right away;
--   * the first clear of each dungeon pays XP and coins once; after that, one
--     clear per day rolls loot (private.grant_loot), nothing else is paid.
--
-- The dungeon definitions live here (idempotent upsert) instead of /content:
-- they are four rows of text, not course material. Destroys nothing.
-- Requires 0013 (loot) to have run first.
-- =============================================================================

create table if not exists public.dungeons (
  id text primary key,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  min_level int not null default 1,
  position int not null default 0,
  xp int not null default 0,
  coins int not null default 0,
  loot_kind text not null references private.loot_sources (kind),
  rooms jsonb not null
);

alter table public.dungeons enable row level security;
revoke all on public.dungeons from anonymous, authenticated;
grant select on public.dungeons to authenticated;
drop policy if exists "anyone signed in can read" on public.dungeons;
create policy "anyone signed in can read" on public.dungeons for select to authenticated using (true);

insert into private.loot_sources (kind, chance_pct, w_rare, w_epic, w_legendary) values
  ('dungeon_1', 30, 75, 22,  3),
  ('dungeon_2', 50, 40, 45, 15)
on conflict (kind) do update set chance_pct = excluded.chance_pct, w_rare = excluded.w_rare,
  w_epic = excluded.w_epic, w_legendary = excluded.w_legendary;

-- Room kinds: monster (free retries), trap (a mistake costs a torch), chest
-- (opens by itself, coins on the first clear), boss (2 exercises, a mistake costs a torch).
insert into public.dungeons (id, name, tagline, description, min_level, position, xp, coins, loot_kind, rooms) values
  ('catacumbas-do-esquema', 'Catacumbas do Esquema', 'Seis salas sob o Reino do SQL',
   'Corredores de tabelas esquecidas, goblins de NULL e um guardião que só cai para quem sabe consultar. Todos os desafios vêm de fases que você já abriu.',
   5, 1, 150, 60, 'dungeon_1',
   '[{"kind":"monster","name":"Goblin do NULL","text":"Ele se esconde onde ninguém olha e finge que não existe. Mostre o que ele quer esconder.","subject":"sql","count":1},
     {"kind":"trap","name":"Corredor das Placas","text":"Uma placa de pedra cede se a consulta estiver errada. Pense antes de pisar.","subject":"sql","count":1},
     {"kind":"chest","name":"Baú de Latão","text":"Um baú esquecido entre as colunas. A tampa abre sozinha quando o corredor fica seguro.","coins":15},
     {"kind":"monster","name":"Aranha do JOIN","text":"Seus fios ligam duas tabelas pelas chaves erradas. Corte o fio certo.","subject":"sql","count":1},
     {"kind":"trap","name":"Poço dos Duplicados","text":"Quem cai aqui conta tudo duas vezes. A resposta precisa vir limpa.","subject":"sql","count":1},
     {"kind":"boss","name":"Guardião do Esquema","text":"Um golem de chaves primárias e estrangeiras. Dois golpes certos o derrubam.","subject":"sql","count":2}]'::jsonb),
  ('labirinto-dos-tres-reinos', 'Labirinto dos Três Reinos', 'Seis salas entre SQL, Python e Power BI',
   'Um labirinto onde cada ala fala outra língua. Os desafios misturam os três reinos, com preferência por fases mais avançadas que você já abriu.',
   20, 2, 300, 120, 'dungeon_2',
   '[{"kind":"monster","name":"Sentinela da Query","text":"Faz uma pergunta de dados e só deixa passar quem responde com SQL.","subject":"sql","count":1},
     {"kind":"trap","name":"Ponte do Loop","text":"A ponte só aguenta um loop que termina. Escreva o código certo.","subject":"python","count":1},
     {"kind":"chest","name":"Baú de Prata","text":"Reluz no fim da ponte. Abre sozinho quando a sala anterior cai.","coins":30},
     {"kind":"monster","name":"Espectro do Dashboard","text":"Um gráfico que mente. Descubra o que o relatório deveria mostrar.","subject":"powerbi","count":1},
     {"kind":"trap","name":"Câmara do Espelho","text":"Cada erro reflete em dobro. Só uma resposta exata quebra o espelho.","subject":"python","count":1},
     {"kind":"boss","name":"Sombra do Soberano","text":"Um chefe que combina os três reinos. Dois golpes certos encerram a travessia.","subject":"sql","count":2}]'::jsonb)
on conflict (id) do update set name = excluded.name, tagline = excluded.tagline, description = excluded.description,
  min_level = excluded.min_level, position = excluded.position, xp = excluded.xp, coins = excluded.coins,
  loot_kind = excluded.loot_kind, rooms = excluded.rooms;

-- -----------------------------------------------------------------------------
-- Runs
-- -----------------------------------------------------------------------------
create table if not exists public.dungeon_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  dungeon_id text not null references public.dungeons on delete restrict,
  run_day date not null,
  exercise_ids text[] not null,
  solved_ids text[] not null default '{}',
  torches int not null default 3,
  attempts int not null default 0,
  status text not null default 'active' check (status in ('active', 'cleared', 'retreated')),
  paid_xp int not null default 0,
  paid_coins int not null default 0,
  looted boolean not null default false,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create unique index if not exists dungeon_runs_one_active on public.dungeon_runs (user_id, dungeon_id) where status = 'active';
create index if not exists dungeon_runs_user on public.dungeon_runs (user_id, dungeon_id, status);

alter table public.dungeon_runs enable row level security;
revoke all on public.dungeon_runs from anonymous, authenticated;
grant select on public.dungeon_runs to authenticated;
drop policy if exists "owner can read" on public.dungeon_runs;
create policy "owner can read" on public.dungeon_runs for select to authenticated using (user_id = (select app.uid()));

-- Exercises of the rooms, in room order: [{room, exercises: [id...]}]. Chests have none.
create or replace function private.dungeon_layout(p_dungeon text, p_ids text[])
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  v_rooms jsonb;
  v_room jsonb;
  v_i int := 0;
  v_pos int := 1;
  v_n int;
  v_out jsonb := '[]';
begin
  select rooms into v_rooms from public.dungeons where id = p_dungeon;
  for v_room in select * from jsonb_array_elements(v_rooms) loop
    v_n := case when v_room->>'kind' = 'chest' then 0 else coalesce((v_room->>'count')::int, 1) end;
    v_out := v_out || jsonb_build_object('room', v_i, 'exercises', to_jsonb(p_ids[v_pos : v_pos + v_n - 1]));
    v_pos := v_pos + v_n;
    v_i := v_i + 1;
  end loop;
  return v_out;
end $$;

-- Index of the room the player stands in: the first room with an unsolved exercise.
-- Chests never block. Past the last room it returns the room count.
create or replace function private.dungeon_room(p_dungeon text, p_ids text[], p_solved text[])
returns int language plpgsql stable set search_path = '' as $$
declare
  v_layout jsonb := private.dungeon_layout(p_dungeon, p_ids);
  v_row jsonb;
begin
  for v_row in select * from jsonb_array_elements(v_layout) loop
    if exists (select 1 from jsonb_array_elements_text(v_row->'exercises') e(id) where not (e.id = any (p_solved))) then
      return (v_row->>'room')::int;
    end if;
  end loop;
  return jsonb_array_length(v_layout);
end $$;

create or replace function private.dungeon_run_json(r public.dungeon_runs)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', r.id, 'dungeon_id', r.dungeon_id, 'run_day', r.run_day,
    'exercise_ids', r.exercise_ids, 'solved_ids', r.solved_ids, 'torches', r.torches, 'attempts', r.attempts,
    'status', r.status, 'room', private.dungeon_room(r.dungeon_id, r.exercise_ids, r.solved_ids),
    'layout', private.dungeon_layout(r.dungeon_id, r.exercise_ids),
    'paid_xp', r.paid_xp, 'paid_coins', r.paid_coins, 'looted', r.looted, 'finished_at', r.finished_at);
$$;

-- The list: every dungeon with its state for this player.
create or replace function public.get_dungeons()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_today date := private.today(v_uid);
  v_level int;
begin
  select level into v_level from public.profiles where id = v_uid;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', d.id, 'name', d.name, 'tagline', d.tagline, 'description', d.description,
      'min_level', d.min_level, 'xp', d.xp, 'coins', d.coins, 'rooms', d.rooms,
      'locked', v_level < d.min_level,
      'ever_cleared', exists (select 1 from public.dungeon_runs r where r.user_id = v_uid and r.dungeon_id = d.id and r.status = 'cleared'),
      'looted_today', exists (select 1 from public.dungeon_runs r where r.user_id = v_uid and r.dungeon_id = d.id and r.looted and r.run_day = v_today),
      'active', (select private.dungeon_run_json(r) from public.dungeon_runs r where r.user_id = v_uid and r.dungeon_id = d.id and r.status = 'active')
    ) order by d.position) from public.dungeons d), '[]'::jsonb);
end $$;

-- Opens (or returns) the active run of a dungeon.
create or replace function public.start_dungeon(p_dungeon text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_today date := private.today(v_uid);
  v_dungeon public.dungeons;
  v_level int;
  v_run public.dungeon_runs;
  v_ids text[] := '{}';
  v_room jsonb;
  v_pick text;
  v_deep boolean;
  v_n int;
begin
  perform private.lock_player(v_uid);
  select * into v_dungeon from public.dungeons where id = p_dungeon;
  if not found then raise exception 'Masmorra não encontrada' using errcode = 'P0001'; end if;
  select level into v_level from public.profiles where id = v_uid;
  if v_level < v_dungeon.min_level then
    raise exception 'Esta masmorra abre no nível %', v_dungeon.min_level using errcode = 'P0001';
  end if;

  select * into v_run from public.dungeon_runs where user_id = v_uid and dungeon_id = p_dungeon and status = 'active';
  if found then return private.dungeon_run_json(v_run); end if;

  v_deep := v_dungeon.min_level >= 20;
  select count(*) into v_n from public.dungeon_runs where user_id = v_uid and dungeon_id = p_dungeon;

  for v_room in select * from jsonb_array_elements(v_dungeon.rooms) loop
    continue when v_room->>'kind' = 'chest';
    for i in 1..coalesce((v_room->>'count')::int, 1) loop
      select e.id into v_pick
      from public.exercises e
      join public.missions m on m.id = e.mission_id and m.archived_at is null
      join public.campaign_stages s on s.id = m.stage_id and s.is_published
      join public.campaigns c on c.id = s.campaign_id
      where e.archived_at is null and e.kind <> 'deliverable'
        and not (e.id = any (v_ids))
        and exists (select 1 from public.user_stage_progress p where p.user_id = v_uid and p.stage_id = s.id)
      order by (c.subject_id = v_room->>'subject') desc,
               case when v_deep then (case s.tier when 'avancado' then 0 when 'intermediario' then 1 else 2 end) else 0 end,
               md5(v_uid::text || p_dungeon || v_n::text || v_today::text || e.id)
      limit 1;
      if v_pick is null then
        raise exception 'Abra mais fases para entrar nesta masmorra' using errcode = 'P0001';
      end if;
      v_ids := v_ids || v_pick;
    end loop;
  end loop;

  insert into public.dungeon_runs (user_id, dungeon_id, run_day, exercise_ids)
  values (v_uid, p_dungeon, v_today, v_ids) returning * into v_run;
  return private.dungeon_run_json(v_run);
end $$;

-- One answer inside a dungeon.
create or replace function public.submit_dungeon_answer(p_run uuid, p_exercise text, p_fingerprint text, p_query text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_run public.dungeon_runs;
  v_dungeon public.dungeons;
  v_ex record;
  v_room int;
  v_room_def jsonb;
  v_layout jsonb;
  v_correct boolean;
  v_events jsonb := '[]';
  v_gain jsonb := '[]';
  v_first boolean;
  v_today boolean;
  v_chest int;
begin
  perform private.lock_player(v_uid);
  select * into v_run from public.dungeon_runs where id = p_run and user_id = v_uid for update;
  if not found then raise exception 'Masmorra não encontrada' using errcode = 'P0001'; end if;
  if v_run.status <> 'active' then raise exception 'Esta travessia já terminou' using errcode = 'P0001'; end if;
  select * into v_dungeon from public.dungeons where id = v_run.dungeon_id;

  v_room := private.dungeon_room(v_run.dungeon_id, v_run.exercise_ids, v_run.solved_ids);
  v_layout := private.dungeon_layout(v_run.dungeon_id, v_run.exercise_ids);
  if v_room >= jsonb_array_length(v_layout) or not (v_layout->v_room->'exercises' ? p_exercise) then
    raise exception 'Este desafio não é da sala atual' using errcode = 'P0001';
  end if;
  v_room_def := v_dungeon.rooms->v_room;

  select e.id, e.mission_id, m.stage_id, s.name as stage_name into v_ex
  from public.exercises e join public.missions m on m.id = e.mission_id join public.campaign_stages s on s.id = m.stage_id
  where e.id = p_exercise;

  v_correct := exists (select 1 from private.exercise_keys where exercise_id = p_exercise and fingerprint = p_fingerprint);
  -- Recorded as review: it feeds mastery and the Grimório without touching mission progress.
  insert into public.mission_attempts (user_id, exercise_id, mission_id, query, correct, is_review)
  values (v_uid, p_exercise, v_ex.mission_id, left(coalesce(p_query, ''), 20000), v_correct, true);

  update public.dungeon_runs
  set attempts = attempts + 1,
      solved_ids = case when v_correct then solved_ids || p_exercise else solved_ids end,
      torches = case when not v_correct and v_room_def->>'kind' in ('trap', 'boss') then greatest(0, torches - 1) else torches end
  where id = p_run returning * into v_run;

  if v_correct then
    v_events := v_events || jsonb_build_object('type', 'dungeon_hit') || private.register_activity(v_uid, 0, 1);
    if private.dungeon_room(v_run.dungeon_id, v_run.exercise_ids, v_run.solved_ids) >= jsonb_array_length(v_layout) then
      -- Cleared. The first clear of a dungeon pays XP and coins (chests included); one clear a day rolls loot.
      v_first := not exists (select 1 from public.dungeon_runs where user_id = v_uid and dungeon_id = v_run.dungeon_id and status = 'cleared');
      v_today := not exists (select 1 from public.dungeon_runs where user_id = v_uid and dungeon_id = v_run.dungeon_id and looted and run_day = v_run.run_day);
      select coalesce(sum((r->>'coins')::int), 0) into v_chest from jsonb_array_elements(v_dungeon.rooms) r where r->>'kind' = 'chest';
      if v_first then
        v_gain := private.grant(v_uid, v_dungeon.xp, v_dungeon.coins + v_chest, 'Masmorra: ' || v_dungeon.name, 'dungeon', p_run::text);
      end if;
      if v_today then
        perform private.grant_loot(v_uid, v_dungeon.loot_kind, v_run.dungeon_id || ':' || v_run.run_day::text);
      end if;
      update public.dungeon_runs
      set status = 'cleared', finished_at = now(), looted = v_today,
          paid_xp = case when v_first then v_dungeon.xp else 0 end,
          paid_coins = case when v_first then v_dungeon.coins + v_chest else 0 end
      where id = p_run returning * into v_run;
      v_events := v_events || jsonb_build_object('type', 'dungeon_cleared', 'dungeon_id', v_run.dungeon_id, 'first', v_first) || v_gain;
      perform private.log_activity(v_uid, 'dungeon', 'Masmorra concluída: ' || v_dungeon.name, private.stage_subject(v_ex.stage_id), v_ex.stage_name,
        p_xp => private.sum_xp(v_gain), p_coins => private.sum_coins(v_gain));
    end if;
  elsif v_run.torches = 0 then
    update public.dungeon_runs set status = 'retreated', finished_at = now() where id = p_run returning * into v_run;
    v_events := v_events || jsonb_build_object('type', 'dungeon_retreat', 'dungeon_id', v_run.dungeon_id);
  end if;

  return jsonb_build_object(
    'correct', v_correct, 'run', private.dungeon_run_json(v_run),
    'explanation', case when v_correct then (select body from private.exercise_explanations where exercise_id = p_exercise) end,
    'events', v_events || private.check_achievements(v_uid));
end $$;

-- Hints and the commented solution are allowed inside a dungeon, like in a Memory battle.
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
        or exists (select 1 from public.dungeon_runs r where r.user_id = p_user and p_exercise = any (r.exercise_ids))
      )
  );
$$;

revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function
  public.get_dungeons(),
  public.start_dungeon(text),
  public.submit_dungeon_answer(uuid, text, text, text)
to authenticated;
