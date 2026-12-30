#!/usr/bin/env bash
# Runs the migrations and access tests on a throwaway local Postgres, never on a real project. Needs Postgres installed.
#   npm run test:db
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
bin="$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | tail -1 || true)"
[ -n "$bin" ] && PATH="$bin:$PATH"
command -v initdb >/dev/null || { echo "Postgres is not installed (initdb not found)"; exit 1; }
work="$(mktemp -d)"
run() { "$@"; }
# Postgres refuses to run as root, as in a cloud container.
if [ "$(id -u)" = 0 ]; then chown postgres "$work"; run() { setpriv --reuid=postgres --regid=postgres --init-groups "$@"; }; fi
cd "$work"
stop() { run pg_ctl -D "$work/db" -m immediate stop >/dev/null 2>&1 || true; cd /; rm -rf "$work"; }
trap stop EXIT
run initdb -D "$work/db" -U postgres -A trust >/dev/null
run pg_ctl -D "$work/db" -w -l "$work/log" -o "-c listen_addresses='' -k $work" start >/dev/null
sql() { psql -h "$work" -U postgres -v ON_ERROR_STOP=1 -q -o /dev/null "$@"; }
# The parts of Supabase the migrations rely on, including its habit of granting everything on new tables.
sql <<'SQL'
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
SQL
for f in "$here"/migrations/*.sql; do sql < "$f"; done
sql < "$here/tests/access.sql"
