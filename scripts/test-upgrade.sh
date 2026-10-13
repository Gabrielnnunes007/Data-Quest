#!/usr/bin/env bash
# Upgrade path, the way production is updated: a database on the previous
# release (its migrations + its seed) with real player progress gets the new
# migrations and then the new seed parts, in order, twice. Checks that no
# progress is lost. Requires a local PostgreSQL 15+ (psql in PATH).
#   PGHOST=localhost PGPORT=5432 PGUSER=postgres ./scripts/test-upgrade.sh [base-ref]
set -euo pipefail
cd "$(dirname "$0")/.."

BASE="${1:-origin/master}"
DB="dq_upgrade_$$"
PSQL=(psql -v ON_ERROR_STOP=1 -q)
WORK="$(mktemp -d)"

"${PSQL[@]}" -d postgres -c "create database $DB" >/dev/null
trap '"${PSQL[@]}" -d postgres -c "drop database if exists $DB" >/dev/null; rm -rf "$WORK"' EXIT

# Prints the test notices; any SQL error stops the run.
run() {
  echo "→ $1"
  local out
  out="$("${PSQL[@]}" -d "$DB" -f "$2" 2>&1)" || { echo "$out" >&2; exit 1; }
  echo "$out" | sed -n 's/.*NOTICE:  \(✓.*\)/\1/p'
}

run "stub" supabase/tests/00_supabase_stub.sql
for file in $(git ls-tree --name-only "$BASE" supabase/migrations/ | sort); do
  git show "$BASE:$file" > "$WORK/m.sql"
  run "$BASE: $file" "$WORK/m.sql"
done
git show "$BASE:supabase/seed.sql" > "$WORK/seed.sql"
run "$BASE: seed.sql" "$WORK/seed.sql"

run "progress on the old release" supabase/tests/20_upgrade_before.sql

# New migrations twice: the SQL Editor makes re-running one easy.
for pass in 1 2; do
  for file in supabase/migrations/*.sql; do
    git cat-file -e "$BASE:$file" 2>/dev/null && continue
    run "new (run $pass): $file" "$file"
  done
done
for pass in 1 2; do
  for file in supabase/seed-parts/*.sql; do run "seed (run $pass): $(basename "$file")" "$file"; done
done

run "checks after the upgrade" supabase/tests/21_upgrade_after.sql
echo "Upgrade test passed."
