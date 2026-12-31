-- Old data goes, and nothing else does. Run by supabase/tests/run.sh.
\set ON_ERROR_STOP on
truncate auth.users cascade;
insert into auth.users (id, email, created_at, last_sign_in_at)
  select ('00000000-0000-0000-0000-00000000000' || x)::uuid, x, now() - interval '30 months', now() - m * interval '1 month'
  from (values ('a', 25), ('b', 23), ('c', 30), ('d', 30), ('e', 30), ('f', null)) v (x, m);
-- c still backs up and d still opens the app, though both signed in long ago. e has both, but old.
insert into public.progress (user_id, data) values ('00000000-0000-0000-0000-00000000000c', '{}'), ('00000000-0000-0000-0000-00000000000e', '{}');
alter table public.progress disable trigger stamp_progress;
update public.progress set updated_at = now() - interval '26 months' where user_id = '00000000-0000-0000-0000-00000000000e';
alter table public.progress enable trigger stamp_progress;
insert into auth.sessions (id, user_id, updated_at, refreshed_at) values
  (gen_random_uuid(), '00000000-0000-0000-0000-00000000000d', now() - interval '30 months', now() - interval '1 month'),
  (gen_random_uuid(), '00000000-0000-0000-0000-00000000000e', now() - interval '30 months', null);
insert into public.events (id, user_id, name, step_id, build, happened_at, received_at)
  select gen_random_uuid(), '00000000-0000-0000-0000-00000000000b', 'step_started', m::text, 'b', now(), now() - m * interval '1 month' from unnest(array[1, 11, 13]) m;
insert into public.feedback (id, user_id, kind, text, created_at) values (gen_random_uuid(), '00000000-0000-0000-0000-00000000000b', 'idea', 'old', now() - interval '20 months');
select private.tidy_up();
do $$ declare left_ text; begin
  select string_agg(email, '' order by email) into left_ from auth.users;
  if left_ <> 'bcd' then raise exception 'accounts left: %', left_; end if;
  select string_agg(step_id, ',' order by step_id) into left_ from public.events;
  if left_ <> '1,11' then raise exception 'usage left: %', left_; end if;
  if (select count(*) from public.feedback) <> 1 then raise exception 'a report was lost'; end if;
end $$;
-- The app must not be able to run it
do $$ declare r text; begin foreach r in array array['anon', 'authenticated'] loop
  if has_schema_privilege(r, 'private', 'usage') or has_function_privilege(r, 'private.tidy_up()', 'execute') then raise exception '% can run tidy_up', r; end if;
end loop; end $$;

