-- Deletes what the privacy notice says is not kept: usage after 12 months, and accounts nobody has used for 24.
-- An account is in use if its person signed in, opened the app while signed in, or backed anything up.
create schema private;
revoke all on schema private from public;

create function private.tidy_up() returns void language plpgsql set search_path = '' as $$
begin
  delete from public.events where received_at < now() - interval '12 months';
  delete from auth.users u where greatest(
    u.created_at, u.last_sign_in_at,
    (select p.updated_at from public.progress p where p.user_id = u.id),
    (select max(greatest(s.updated_at, s.refreshed_at at time zone 'utc')) from auth.sessions s where s.user_id = u.id)
  ) < now() - interval '24 months';
end $$;
revoke execute on function private.tidy_up() from public, anon, authenticated;

-- Every night at 03:17. A plain Postgres, as in the tests, has no pg_cron and only gets the function.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
    perform cron.schedule('tidy-up', '17 3 * * *', 'select private.tidy_up()');
  else
    raise notice 'no pg_cron here, so tidy_up is not scheduled';
  end if;
end $$;
