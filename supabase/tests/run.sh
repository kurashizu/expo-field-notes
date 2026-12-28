#!/usr/bin/env bash
# Runs the migration and RLS tests in a throwaway database.
# Needs a local Postgres 14+ and a superuser connection (PGHOST / PGUSER etc.).
# Use a disposable server: the stub creates the roles "anon" and "authenticated".
set -euo pipefail
cd "$(dirname "$0")/.."
db="rls_test_$$"
createdb "$db"
trap 'dropdb "$db"; dropuser --if-exists anon; dropuser --if-exists authenticated' EXIT
psql -q -d "$db" -v ON_ERROR_STOP=1 -f tests/stub.sql -f migrations/0001_init.sql -f tests/rls.sql
