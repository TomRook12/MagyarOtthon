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
create table auth.users (id uuid primary key, email text, created_at timestamptz not null default now(), last_sign_in_at timestamptz);
create table auth.sessions (id uuid primary key, user_id uuid references auth.users (id) on delete cascade, updated_at timestamptz, refreshed_at timestamp);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create schema vault;   -- hosted Supabase encrypts these; here they are plain
create table vault.decrypted_secrets (name text unique, decrypted_secret text);
create function vault.create_secret(secret text, name text) returns uuid language sql as
  $$ insert into vault.decrypted_secrets values ($2, $1); select gen_random_uuid() $$;
grant usage on schema auth, public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
SQL
for f in "$here"/migrations/*.sql; do sql < "$f"; done
sql < "$here/tests/access.sql"
sql < "$here/tests/reminders.sql"

# The saved queries, on made-up people: a joined 30 days ago and practises, b joined then and stopped, c is new.
sql <<'SQL'
truncate auth.users cascade;
insert into auth.users (id, email, created_at) select ('00000000-0000-0000-0000-00000000000' || x)::uuid, x || '@example.com', now() - d * interval '1 day'
  from (values ('a', 30), ('b', 30), ('c', 0)) v (x, d);
insert into public.progress (user_id, data) values
  ('00000000-0000-0000-0000-00000000000a', jsonb_build_object('days', jsonb_build_array('2020-01-01', to_char(now(), 'YYYY-MM-DD')))),
  ('00000000-0000-0000-0000-00000000000b', '{"days":["2020-01-01"]}'), ('00000000-0000-0000-0000-00000000000c', '{"days":"damaged"}');
insert into public.events (id, user_id, name, step_id, build, happened_at) select gen_random_uuid(), ('00000000-0000-0000-0000-00000000000' || x)::uuid, n, s, 'b', now() + o * interval '1 minute'
  from (values ('a','step_started','one',1), ('a','step_finished','one',2), ('a','step_started','two',3), ('a','step_finished','two',4),
    ('b','step_started','one',1), ('b','step_finished','one',2), ('b','step_started','two',3), ('b','step_left','two',4), ('c','step_started','two',1)) v (x, n, s, o);
insert into public.feedback (id, user_id, kind, text) values (gen_random_uuid(), '00000000-0000-0000-0000-00000000000a', 'idea', 'hi');
SQL
check() {
  got="$(psql -h "$work" -U postgres -v ON_ERROR_STOP=1 -At < "$here/queries/$1.sql")"
  [[ "$got" == $2 ]] || { echo "$1 gave:"; echo "$got"; exit 1; }
}
check who-comes-back '3|1|2|1'
check where-people-stop $'two|3|3|1|2|1\none|2|2|2|0|1'
check reports '*|idea|hi|\[\]|a@example.com'
echo "query tests passed"
sql < "$here/tests/retention.sql"
echo "retention tests passed"
