#!/usr/bin/env bash
# Layout regression check (spec §6): every main screen at 360x800 and 1366x768
# must render without horizontal scroll or console errors, and every
# destination must be reachable from the navigation.
#
# Runs entirely locally: a throwaway database (stub + migrations + seed), a
# PostgREST in front of it, a tiny proxy that fakes Supabase Auth for one test
# user, and the app built against that proxy. Requirements: PostgreSQL 15+
# (psql in PATH), a postgrest binary (POSTGREST=/path), Chromium
# (CHROMIUM_PATH=/path) and `npm i --no-save playwright-core`.
#   PGHOST=/var/tmp PGPORT=5433 PGUSER=postgres POSTGREST=/var/tmp/postgrest ./scripts/ui-check/run.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
DB="dq_ui_$$"
WORK="$(mktemp -d)"
PSQL=(psql -v ON_ERROR_STOP=1 -q)
cleanup() {
  kill "${PIDS[@]}" 2>/dev/null || true
  "${PSQL[@]}" -d postgres -c "drop database if exists $DB" >/dev/null || true
  rm -rf "$WORK"
}
PIDS=()
trap cleanup EXIT

"${PSQL[@]}" -d postgres -c "create database $DB" >/dev/null
for f in supabase/tests/00_supabase_stub.sql supabase/migrations/*.sql supabase/seed.sql; do "${PSQL[@]}" -d "$DB" -f "$f" >/dev/null; done
"${PSQL[@]}" -d "$DB" >/dev/null <<'SQL'
do $$ begin if not exists (select 1 from pg_roles where rolname = 'authenticator') then create role authenticator login password 'auth' noinherit; end if; end $$;
grant anon, authenticated to authenticator;
insert into auth.users(id, email, raw_user_meta_data)
values ('11111111-1111-1111-1111-111111111111', 'ui@test.dev', '{"display_name":"Gabriel Teste"}');
SQL

cat > "$WORK/pgrst.conf" <<CONF
db-uri = "postgres://authenticator:auth@/$DB?host=${PGHOST:-/var/run/postgresql}&port=${PGPORT:-5432}"
db-schemas = "public"
db-anon-role = "anon"
jwt-secret = "dataquest-local-ui-test-secret-0123456789abcdef"
server-port = 3000
CONF
"${POSTGREST:-postgrest}" "$WORK/pgrst.conf" > "$WORK/pgrst.log" 2>&1 & PIDS+=($!)
node scripts/ui-check/proxy.mjs & PIDS+=($!)
VITE_SUPABASE_URL=http://localhost:54321 VITE_SUPABASE_ANON_KEY=local npx vite build --outDir "$WORK/dist" >/dev/null
node_modules/.bin/vite preview --outDir "$WORK/dist" --port 4173 --strictPort >/dev/null 2>&1 & PIDS+=($!)
sleep 3
SHOTS="${SHOTS:-$WORK}" node scripts/ui-check/check.mjs
