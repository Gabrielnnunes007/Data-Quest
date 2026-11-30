-- =============================================================================
-- DataQuest · Migration 0013 · Personagem, equipamentos e espólios (Etapa 7)
--
-- Equipment is cosmetic (decision D8): owning and equipping a piece changes
-- how the character looks, never how XP, coins or progress work. Only the
-- consumables keep game effects.
--
-- * inventory_items gains slot, rarity, unique_item, obtain and min_level.
-- * user_equipment holds what the player wears, one piece per slot.
-- * Loot: bosses, Nightmares, Memory battles and epic/legendary achievements
--   may drop a piece. The roll is deterministic: md5(player, source, event),
--   so repeating the event (a reload, a retry, the seed run twice) never
--   rolls again. A piece the player already owns is paid back in coins.
-- * buy_item respects level gates and never sells a unique piece twice.
--
-- Idempotent. Destroys nothing: existing items and inventories are untouched.
-- =============================================================================

alter table public.inventory_items
  add column if not exists slot text check (slot in ('arma', 'armadura', 'botas', 'anel', 'amuleto', 'reliquia')),
  add column if not exists rarity text check (rarity in ('common', 'rare', 'epic', 'legendary')),
  add column if not exists unique_item boolean not null default false,
  add column if not exists obtain text not null default 'shop' check (obtain in ('shop', 'loot')),
  add column if not exists min_level int not null default 1;

-- -----------------------------------------------------------------------------
-- What the character wears
-- -----------------------------------------------------------------------------
create table if not exists public.user_equipment (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  slot text not null check (slot in ('arma', 'armadura', 'botas', 'anel', 'amuleto', 'reliquia')),
  item_id text not null references public.inventory_items on delete cascade,
  equipped_at timestamptz not null default now(),
  primary key (user_id, slot)
);

alter table public.user_equipment enable row level security;
revoke all on public.user_equipment from anonymous, authenticated;
grant select on public.user_equipment to authenticated;
drop policy if exists "owner can read" on public.user_equipment;
create policy "owner can read" on public.user_equipment for select to authenticated using (user_id = (select app.uid()));

-- -----------------------------------------------------------------------------
-- Loot: one row per rolled event, with or without a drop
-- -----------------------------------------------------------------------------
create table if not exists private.loot_sources (
  kind text primary key,
  chance_pct int not null check (chance_pct between 0 and 100),
  w_rare int not null,
  w_epic int not null,
  w_legendary int not null,
  check (w_rare + w_epic + w_legendary = 100)
);

insert into private.loot_sources (kind, chance_pct, w_rare, w_epic, w_legendary) values
  ('boss',                 35, 70, 25,  5),
  ('nightmare',           100, 40, 45, 15),
  ('memory_daily',         20, 85, 14,  1),
  ('memory_gate',          30, 75, 22,  3),
  ('achievement_epic',     50, 50, 40, 10),
  ('achievement_legendary', 100, 0, 70, 30)
on conflict (kind) do update set chance_pct = excluded.chance_pct, w_rare = excluded.w_rare,
  w_epic = excluded.w_epic, w_legendary = excluded.w_legendary;

create table if not exists public.user_loot (
  id bigint generated always as identity primary key,
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  source_kind text not null,
  source_id text not null,
  item_id text references public.inventory_items on delete restrict,
  duplicate_coins int not null default 0,
  rolled_at timestamptz not null default now(),
  seen_at timestamptz,
  unique (user_id, source_kind, source_id)
);

alter table public.user_loot enable row level security;
revoke all on public.user_loot from anonymous, authenticated;
grant select on public.user_loot to authenticated;
drop policy if exists "owner can read" on public.user_loot;
create policy "owner can read" on public.user_loot for select to authenticated using (user_id = (select app.uid()));

-- Deterministic number in [0, p_mod) from a seed.
create or replace function private.roll(p_seed text, p_mod int)
returns int language sql immutable set search_path = '' as $$
  select (('x' || substr(md5(p_seed), 1, 8))::bit(32)::bigint % p_mod)::int;
$$;

-- Rolls the loot of one event. Calling it again for the same event does nothing.
create or replace function private.grant_loot(p_user uuid, p_kind text, p_source text)
returns void language plpgsql set search_path = '' as $$
declare
  v_src private.loot_sources;
  v_seed text := p_user::text || ':' || p_kind || ':' || p_source;
  v_roll int;
  v_rarity text;
  v_item public.inventory_items;
  v_coins int;
  v_rows int;
begin
  select * into v_src from private.loot_sources where kind = p_kind;
  if not found then return; end if;

  insert into public.user_loot (user_id, source_kind, source_id) values (p_user, p_kind, p_source)
  on conflict (user_id, source_kind, source_id) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then return; end if;

  if private.roll(v_seed || ':drop', 100) >= v_src.chance_pct then return; end if;

  v_roll := private.roll(v_seed || ':rarity', 100);
  v_rarity := case when v_roll < v_src.w_rare then 'rare'
                   when v_roll < v_src.w_rare + v_src.w_epic then 'epic'
                   else 'legendary' end;

  select * into v_item from public.inventory_items
  where obtain = 'loot' and rarity = v_rarity
  order by md5(v_seed || id) limit 1;
  if not found then return; end if;

  if exists (select 1 from public.user_inventory where user_id = p_user and item_id = v_item.id and quantity > 0) then
    v_coins := round(private.cfg('item_price_' || v_rarity) * private.cfg('loot_duplicate_pct') / 100.0);
    if v_coins > 0 then
      perform private.grant(p_user, 0, v_coins, 'Espólio repetido: ' || v_item.name, 'loot', p_source);
    end if;
    update public.user_loot set item_id = v_item.id, duplicate_coins = v_coins
    where user_id = p_user and source_kind = p_kind and source_id = p_source;
  else
    insert into public.user_inventory (user_id, item_id, quantity) values (p_user, v_item.id, 1)
    on conflict (user_id, item_id) do update set quantity = 1;
    update public.user_loot set item_id = v_item.id
    where user_id = p_user and source_kind = p_kind and source_id = p_source;
    perform private.log_activity(p_user, 'item', 'Espólio: ' || v_item.name);
  end if;
end $$;

-- Triggers: the loot hangs on the event itself, so no game rule had to change.
create or replace function private.loot_on_boss() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.defeated_at is null and new.defeated_at is not null then
    perform private.grant_loot(new.user_id,
      case when exists (select 1 from public.bosses b where b.id = new.boss_id and b.requires_boss_id is not null)
           then 'nightmare' else 'boss' end,
      new.boss_id);
  end if;
  return new;
end $$;

create or replace function private.loot_on_memory() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.defeated_at is null and new.defeated_at is not null then
    perform private.grant_loot(new.user_id, case new.kind when 'gate' then 'memory_gate' else 'memory_daily' end, new.id::text);
  end if;
  return new;
end $$;

create or replace function private.loot_on_achievement() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_rarity text;
begin
  select rarity into v_rarity from public.achievements where id = new.achievement_id;
  if v_rarity in ('epic', 'legendary') then
    perform private.grant_loot(new.user_id, 'achievement_' || v_rarity, new.achievement_id);
  end if;
  return new;
end $$;

drop trigger if exists loot_boss on public.user_bosses;
create trigger loot_boss after update of defeated_at on public.user_bosses
  for each row execute function private.loot_on_boss();
drop trigger if exists loot_memory on public.memory_battles;
create trigger loot_memory after update of defeated_at on public.memory_battles
  for each row execute function private.loot_on_memory();
drop trigger if exists loot_achievement on public.user_achievements;
create trigger loot_achievement after insert on public.user_achievements
  for each row execute function private.loot_on_achievement();

-- -----------------------------------------------------------------------------
-- Shop: level gates, unique pieces, one charge per purchase
-- -----------------------------------------------------------------------------
create or replace function public.buy_item(p_item text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_item public.inventory_items;
  v_level int;
  v_events jsonb;
begin
  perform private.lock_player(v_uid);
  select * into v_item from public.inventory_items where id = p_item and price_coins is not null and obtain = 'shop';
  if not found then raise exception 'Item indisponível'; end if;

  select level into v_level from public.profiles where id = v_uid;
  if v_level < v_item.min_level then
    raise exception 'Este item abre no nível %', v_item.min_level using errcode = 'P0001';
  end if;
  if v_item.unique_item and exists (select 1 from public.user_inventory where user_id = v_uid and item_id = p_item and quantity > 0) then
    raise exception 'Você já possui este item' using errcode = 'P0001';
  end if;

  v_events := private.grant(v_uid, 0, -v_item.price_coins, 'Item: ' || v_item.name, 'item', p_item);
  if v_item.unique_item then
    insert into public.user_inventory (user_id, item_id, quantity) values (v_uid, p_item, 1)
    on conflict (user_id, item_id) do update set quantity = 1;
  else
    insert into public.user_inventory (user_id, item_id, quantity) values (v_uid, p_item, 1)
    on conflict (user_id, item_id) do update set quantity = public.user_inventory.quantity + 1;
  end if;
  perform private.log_activity(v_uid, 'item', 'Item comprado: ' || v_item.name, p_coins => -v_item.price_coins);

  return jsonb_build_object('events', v_events || jsonb_build_object(
    'type', 'item', 'item_id', p_item, 'name', v_item.name, 'quantity', 1));
end $$;

-- -----------------------------------------------------------------------------
-- Equip, unequip and loot notices
-- -----------------------------------------------------------------------------
create or replace function public.equip_item(p_item text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_item public.inventory_items;
begin
  select * into v_item from public.inventory_items where id = p_item and slot is not null;
  if not found then raise exception 'Este item não é um equipamento' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.user_inventory where user_id = v_uid and item_id = p_item and quantity > 0) then
    raise exception 'Você não possui este item' using errcode = 'P0001';
  end if;
  insert into public.user_equipment (user_id, slot, item_id) values (v_uid, v_item.slot, p_item)
  on conflict (user_id, slot) do update set item_id = excluded.item_id, equipped_at = now();
  return jsonb_build_object('slot', v_item.slot, 'item_id', p_item, 'events', '[]'::jsonb);
end $$;

create or replace function public.unequip_item(p_slot text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.require_user();
begin
  delete from public.user_equipment where user_id = v_uid and slot = p_slot;
  return jsonb_build_object('slot', p_slot, 'events', '[]'::jsonb);
end $$;

-- The drops the player has not been told about yet. Reading them marks them as seen.
create or replace function public.get_new_loot()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
  v_out jsonb;
begin
  with seen as (
    update public.user_loot set seen_at = now()
    where user_id = v_uid and seen_at is null
    returning source_kind, item_id, duplicate_coins, rolled_at
  )
  select coalesce(jsonb_agg(jsonb_build_object('source', s.source_kind, 'item_id', s.item_id,
           'duplicate_coins', s.duplicate_coins) order by s.rolled_at), '[]'::jsonb)
  into v_out from seen s where s.item_id is not null;
  return v_out;
end $$;

-- -----------------------------------------------------------------------------
-- Privileges
-- -----------------------------------------------------------------------------
revoke all on all functions in schema private from public, anonymous, authenticated;
revoke execute on all functions in schema public from public, anonymous;
grant execute on function
  public.buy_item(text),
  public.equip_item(text),
  public.unequip_item(text),
  public.get_new_loot()
to authenticated;
