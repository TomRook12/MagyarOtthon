-- One person must not reach another's data. Run by supabase/tests/run.sh on a throwaway local database.
\set ON_ERROR_STOP on
create schema t;
create function t.sign_in(who text) returns void language sql as
  $$ select set_config('request.jwt.claim.sub', who, false) $$;
-- Runs `q` and insists it fails with the error code given.
create function t.refused(q text, code text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then
    if sqlstate = code then return; end if;
    raise exception 'expected %, got % (%) for: %', code, sqlstate, sqlerrm, q;
  end;
  raise exception 'should have been refused: %', q;
end $$;
create function t.rows(q text, want int) returns void language plpgsql as $$
declare n int; begin execute q; get diagnostics n = row_count;
  if n <> want then raise exception 'expected % rows, got % for: %', want, n, q; end if; end $$;
grant usage on schema t to anon, authenticated;

insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');

set role authenticated;
select t.sign_in('00000000-0000-0000-0000-00000000000a');
insert into public.progress (data) values ('{"days":["2026-12-30"]}');
insert into public.events (id, name, step_id, build, happened_at) values (gen_random_uuid(), 'step_started', 'x', 'b', now());
insert into public.feedback (id, kind, text) values ('00000000-0000-0000-0000-0000000000f1', 'bug', 'hello');
select t.rows($$update public.progress set data = '{"days":[]}' where version = 1$$, 1);
select t.rows($$update public.progress set data = '{"days":[]}' where version = 1$$, 0);  -- a stale version changes nothing
select t.rows($$select 1 from public.progress where version = 2$$, 1);
-- A retry is refused as a duplicate, and does not add a second copy
select t.refused($$insert into public.feedback (id, kind, text) values ('00000000-0000-0000-0000-0000000000f1', 'bug', 'hello')$$, '23505');
-- Nobody sets the owner or the version by hand
select t.refused($$update public.progress set version = 9$$, '42501');
select t.refused($$update public.progress set user_id = '00000000-0000-0000-0000-00000000000b'$$, '42501');
-- A new report is open, and nobody using the app sets or changes its status
select t.refused($$insert into public.feedback (id, kind, text, status) values (gen_random_uuid(), 'bug', 'x', 'open')$$, '42501');
select t.refused($$insert into public.feedback (id, kind, text, resolution) values (gen_random_uuid(), 'bug', 'x', 'x')$$, '42501');
select t.refused($$update public.feedback set status = 'closed'$$, '42501');
reset role;
select t.rows($$select 1 from public.feedback where status = 'open' and resolution is null and resolved_at is null$$, 1);
select t.refused($$update public.feedback set status = 'completed'$$, '23514');
select t.refused($$update public.feedback set status = 'closed'$$, '23514');   -- closed needs a resolution and a time
select t.rows($$update public.feedback set status = 'closed', resolution = 'fixed', resolved_at = now()$$, 1);
select t.refused($$update public.feedback set status = 'open'$$, '23514');
set role authenticated;
-- The limits
select t.refused($$insert into public.events (id, name, step_id, build, happened_at) values (gen_random_uuid(), 'other', 'x', 'b', now())$$, '23514');
select t.refused($$insert into public.feedback (id, kind, text) values (gen_random_uuid(), 'bug', repeat('x', 1001))$$, '23514');
select t.refused($$update public.progress set data = '{"report":{"text":"private"}}'$$, '23514');
select t.refused($$update public.progress set data = jsonb_build_object('x', repeat('x', 1000001))$$, '23514');

-- The second person, against the first person's rows
select t.sign_in('00000000-0000-0000-0000-00000000000b');
select t.rows($$select 1 from public.progress$$, 0);
select t.rows($$update public.progress set data = '{}'$$, 0);
select t.refused($$insert into public.progress (user_id, data) values ('00000000-0000-0000-0000-00000000000a', '{}')$$, '42501');
select t.refused($$insert into public.events (user_id, id, name, step_id, build, happened_at) values ('00000000-0000-0000-0000-00000000000a', gen_random_uuid(), 'step_left', 'x', 'b', now())$$, '42501');
select t.refused($$insert into public.feedback (user_id, id, kind, text) values ('00000000-0000-0000-0000-00000000000a', gen_random_uuid(), 'bug', 'x')$$, '42501');
select t.refused($$select 1 from public.events$$, '42501');
select t.refused($$select 1 from public.feedback$$, '42501');
select t.refused($$delete from public.progress$$, '42501');
select t.refused($$delete from public.events$$, '42501');
select t.refused($$delete from public.feedback$$, '42501');

-- No function in the app's schema is open to the app unless a migration says so
reset role;
select t.rows($$select 1 from pg_proc p, unnest(array['anon', 'authenticated']) r where p.pronamespace = 'public'::regnamespace and has_function_privilege(r, p.oid, 'execute')$$, 0);

-- The policies must hold on their own, even if someone later widens the grants
reset role;
begin;
grant all on public.progress, public.events, public.feedback to authenticated;
set local role authenticated;
select t.rows($$select 1 from public.events$$, 0);
select t.rows($$select 1 from public.feedback$$, 0);
select t.rows($$delete from public.progress$$, 0);
select t.refused($$insert into public.progress (user_id, data) values ('00000000-0000-0000-0000-00000000000a', '{}')$$, '42501');
select t.refused($$insert into public.events (user_id, id, name, step_id, build, happened_at) values ('00000000-0000-0000-0000-00000000000a', gen_random_uuid(), 'step_left', 'x', 'b', now())$$, '42501');
select t.refused($$insert into public.feedback (user_id, id, kind, text) values ('00000000-0000-0000-0000-00000000000a', gen_random_uuid(), 'bug', 'x')$$, '42501');
rollback;

-- Signed out: nothing at all
set role anon;
select t.sign_in('');
select t.refused($$select 1 from public.progress$$, '42501');
select t.refused($$insert into public.feedback (id, kind, text) values (gen_random_uuid(), 'bug', 'x')$$, '42501');
select t.refused($$insert into public.events (id, name, step_id, build, happened_at) values (gen_random_uuid(), 'step_left', 'x', 'b', now())$$, '42501');

-- Removing the account removes everything
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select t.rows($$select 1 from public.progress union all select 1 from public.events union all select 1 from public.feedback$$, 0);
\echo access tests passed
