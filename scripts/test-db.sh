#!/usr/bin/env bash
# Applies the migrations + seed to a throwaway database and runs the engine
# tests. Requires a local PostgreSQL 15+ (psql in PATH).
#   PGHOST=localhost PGPORT=5432 PGUSER=postgres ./scripts/test-db.sh
set -euo pipefail
cd "$(dirname "$0")/.."

DB="dq_test_$$"
PSQL=(psql -v ON_ERROR_STOP=1 -q)

"${PSQL[@]}" -d postgres -c "create database $DB" >/dev/null
trap '"${PSQL[@]}" -d postgres -c "drop database if exists $DB" >/dev/null' EXIT

for file in supabase/tests/00_supabase_stub.sql supabase/migrations/*.sql supabase/seed.sql supabase/seed.sql; do
  echo "→ $file"
  "${PSQL[@]}" -d "$DB" -f "$file" >/dev/null
done

echo "→ supabase/tests/10_engine_test.sql"
"${PSQL[@]}" -d "$DB" -f supabase/tests/10_engine_test.sql 2>&1 | sed -n -e 's/.*NOTICE:  //p' -e '/ERROR/p' -e '/CONTEXT/p'
echo "All database tests passed."
