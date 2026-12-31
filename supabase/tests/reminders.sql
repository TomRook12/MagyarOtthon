-- Who gets a reminder, and when. Run by supabase/tests/run.sh, after access.sql.
\set ON_ERROR_STOP on
truncate auth.users cascade;
insert into auth.users (id, email) select ('00000000-0000-0000-0000-00000000000' || x)::uuid, x from unnest(array['a', 'b']) x;
create function t.address(x text) returns text language sql as $$ select 'https://fcm.googleapis.com/fcm/send/' || x $$;
grant execute on function t.address(text) to authenticated;

-- The app: its own rows only
set role authenticated;
select t.sign_in('00000000-0000-0000-0000-00000000000a');
insert into public.reminders (endpoint, at, zone) values (t.address('a'), '19:30', 'Europe/London');
insert into public.reminders (endpoint, at, zone) values (t.address('a'), '20:00', 'Europe/London')
  on conflict (endpoint) do update set endpoint = excluded.endpoint, at = excluded.at, zone = excluded.zone;   -- as the app saves it
select t.rows($$select endpoint, at, zone from public.reminders where at = '20:00'$$, 1);
select t.refused($$insert into public.reminders (endpoint, at, zone) values ('https://example.com/x', '19:30', 'Europe/London')$$, '23514');
select t.refused($$insert into public.reminders (endpoint, at, zone) values ('https://fcm.googleapis.com.evil.com/x', '19:30', 'Europe/London')$$, '23514');
select t.refused($$insert into public.reminders (endpoint, at, zone) values ('https://evil.com/.push.apple.com/', '19:30', 'Europe/London')$$, '23514');
select t.refused($$insert into public.reminders (endpoint, at, zone) values (t.address('z'), '19:30', 'Nowhere/Land')$$, '22023');
select t.refused($$update public.reminders set last_day = '2020-01-01'$$, '42501');
select t.refused($$select user_id from public.reminders$$, '42501');
select t.refused($$select public.claim_reminders('x')$$, '42501');
select t.refused($$select public.push_signing_key()$$, '42501');
select t.sign_in('00000000-0000-0000-0000-00000000000b');
select t.rows($$select endpoint from public.reminders$$, 0);
select t.rows($$update public.reminders set at = '01:00'$$, 0);
select t.rows($$delete from public.reminders$$, 0);
select t.refused($$insert into public.reminders (endpoint, at, zone) values (t.address('a'), '09:00', 'Europe/London')
  on conflict (endpoint) do update set at = excluded.at$$, '42501');
set role anon;
select t.refused($$select endpoint from public.reminders$$, '42501');
reset role;
delete from auth.users where email = 'a';
select t.rows($$select 1 from public.reminders$$, 0);

-- When. Each case says how many minutes ago its time was, by a clock in Auckland, and what the person has done.
create table t.cases (name text primary key, ago int, seen int, done text, due boolean);
insert into t.cases values
  ('just now',             0,  1, null, true),
  ('an hour late',        60,  1, null, true),
  ('too late',           121,  1, null, false),
  ('still to come',      -30,  0, null, false),
  ('already sent',        10,  0, null, false),
  ('no progress yet',     10,  1, '{}', true),
  ('practised, no goal',  10,  1, '{"days":["D"]}', false),
  ('practised yesterday', 10,  1, '{"days":["Y"]}', true),
  ('goal reached',        10,  1, '{"goals":{"2020-01-01":15},"time":{"D":{"p":600,"q":300}}}', false),
  ('goal not reached',    10,  1, '{"goals":{"2020-01-01":15},"time":{"D":{"p":899}},"days":["D"]}', true),
  ('goal turned off',     10,  1, '{"goals":{"2020-01-01":15,"D":0},"days":["D"]}', false),
  ('goal starts later',   10,  1, '{"goals":{"2999-01-01":60},"days":["D"]}', false),
  ('damaged goal',        10,  1, '{"goals":{"2020-01-01":"x"},"time":7,"days":"D"}', true),
  ('damaged time',        10,  1, '{"goals":{"2020-01-01":15},"time":{"D":{"p":"x"}}}', true),
  ('damaged all',         10,  1, '{"goals":[1],"time":[2],"days":{"D":1}}', true);
do $$
declare c record; u uuid; z text := 'Pacific/Auckland'; l timestamp := now() at time zone 'Pacific/Auckland'; w timestamp; d date; got text;
begin
  for c in select * from t.cases loop
    u := gen_random_uuid(); insert into auth.users (id, email) values (u, c.name);
    w := date_trunc('minute', l) - c.ago * interval '1 minute';
    insert into public.reminders (user_id, endpoint, at, zone) values (u, t.address(md5(c.name)), w::time, z);
    d := private.reminder_day(w::time, z);
    -- Turning it on after today's time must not send one straight away
    if (select last_day from public.reminders where user_id = u) <> d then raise exception '% would be sent on turning it on', c.name; end if;
    update public.reminders set last_day = d - c.seen where user_id = u;
    if c.done is not null then insert into public.progress (user_id, data) values (u, replace(replace(c.done, '"D"', to_json(d)::text), '"Y"', to_json(d - 1)::text)::jsonb); end if;
  end loop;
  select string_agg(q.name, ', ') into got from t.cases q join auth.users a on a.email = q.name join public.reminders r on r.user_id = a.id
    where q.due <> (r.id in (select id from private.due_reminders()));
  if got is not null then raise exception 'wrong answer for: %', got; end if;
  -- Opening the app saves the same time again, and must not bring back one already sent
  update public.reminders set at = at, zone = zone;
  if (select count(*) from private.due_reminders()) <> (select count(*) from t.cases where due) then raise exception 'saving again changed who is due'; end if;
end $$;

-- The function: the right key only, and never twice
set role service_role;
select t.refused($$select public.claim_reminders('wrong')$$, '42501');
select t.refused($$select public.claim_reminders(null)$$, '42501');
reset role;
do $$
declare k text := (select decrypted_secret from vault.decrypted_secrets where name = 'reminder_call_key'); n int; begin
  select count(*) into n from public.claim_reminders(k);
  if n <> (select count(*) from t.cases where due) then raise exception 'claimed %', n; end if;
  select count(*) into n from public.claim_reminders(k);
  if n <> 0 then raise exception 'claimed twice'; end if;
  if public.push_signing_key() is not null then raise exception 'a key from nowhere'; end if;
  if public.push_signing_key('one') <> 'one' or public.push_signing_key('two') <> 'one' then raise exception 'the signing key changed'; end if;
end $$;
\echo reminder tests passed
