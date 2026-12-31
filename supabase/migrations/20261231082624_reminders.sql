-- The daily reminder. See "The reminder" in docs/specs/minutes-and-reminder.md.
-- Every minute the database looks for reminders that are due. If there are any, it calls the send-reminders function,
-- which claims them here and sends them.

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Where the phone's maker takes messages for this phone. Only the known services, as the function calls this address.
  endpoint text not null unique check (char_length(endpoint) <= 1000 and endpoint ~
    '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)+push\.apple\.com|([a-z0-9-]+\.)+notify\.windows\.com)/'),
  at time not null,
  zone text not null check (char_length(zone) <= 64),
  last_day date not null            -- the last day dealt with, so there is one a day at most. Set below, never by the app
);
create index reminders_user_id on public.reminders (user_id);

-- The day the latest reminder time fell on, by the person's own clock: today, or yesterday if today's is still to come.
create function private.reminder_day(at time, zone text) returns date language sql stable set search_path = '' as $$
  select (now() at time zone zone)::date - case when (now() at time zone zone)::time < at then 1 else 0 end
$$;

-- Choosing a time that has already passed today means tomorrow. A made-up time zone is refused here (22023).
create function public.stamp_reminder() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.at = old.at and new.zone = old.zone then return new; end if;
  new.last_day := private.reminder_day(new.at, new.zone);
  if tg_op = 'UPDATE' then new.last_day := greatest(new.last_day, old.last_day); end if;
  return new;
end $$;
revoke execute on function public.stamp_reminder() from public, anon, authenticated;
create trigger stamp_reminder before insert or update of endpoint, at, zone on public.reminders
  for each row execute function public.stamp_reminder();

alter table public.reminders enable row level security;
revoke all on public.reminders from anon, authenticated;
grant select (endpoint, at, zone), insert (endpoint, at, zone), update (endpoint, at, zone), delete on public.reminders to authenticated;
grant select, delete on public.reminders to service_role;
create policy "read own reminders" on public.reminders for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own reminders" on public.reminders for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own reminders" on public.reminders for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "remove own reminders" on public.reminders for delete to authenticated using ((select auth.uid()) = user_id);

-- Has this person done enough on `day`? With a goal, its minutes. Without one, anything finished.
-- `data` comes from the phone, so nothing in it is trusted to be the right shape: an error here would stop everyone's.
create function private.studied_enough(data jsonb, day date) returns boolean language plpgsql immutable set search_path = '' as $$
declare goal numeric; seconds numeric; d text := to_char(day, 'YYYY-MM-DD');
begin
  if jsonb_typeof(data -> 'goals') = 'object' then
    select case when jsonb_typeof(value) = 'number' then value::text::numeric end into goal
      from jsonb_each(data -> 'goals') where key collate "C" <= d order by key collate "C" desc limit 1;
  end if;
  if goal > 0 then
    if jsonb_typeof(data -> 'time' -> d) = 'object' then
      select sum(case when jsonb_typeof(value) = 'number' then value::text::numeric end) into seconds from jsonb_each(data -> 'time' -> d);
    end if;
    return floor(coalesce(seconds, 0) / 60) >= goal;
  end if;
  return jsonb_typeof(data -> 'days') = 'array' and data -> 'days' ? d;
end $$;

-- Reminders to send now. More than two hours late is too late.
create function private.due_reminders() returns table (id uuid, day date) language sql stable set search_path = '' as $$
  select r.id, d.day from public.reminders r
    cross join lateral (select private.reminder_day(r.at, r.zone) as day) d
    left join public.progress p on p.user_id = r.user_id
  where r.last_day < d.day and (now() at time zone r.zone) - (d.day + r.at) < interval '2 hours'
    and not coalesce(private.studied_enough(p.data, d.day), false)
$$;

-- For the function only. `key` proves the call came from this database. Claiming marks them as sent, so that two calls
-- at once cannot send the same one twice.
create function public.claim_reminders(key text) returns table (endpoint text) language plpgsql security definer set search_path = '' as $$
begin
  if key is distinct from (select s.decrypted_secret from vault.decrypted_secrets s where s.name = 'reminder_call_key') or key is null then
    raise exception 'wrong key' using errcode = '42501';
  end if;
  return query update public.reminders r set last_day = d.day from private.due_reminders() d
    where r.id = d.id and r.last_day < d.day returning r.endpoint;
end $$;
-- The key that signs messages. The function makes it the first time, and it is kept in the Vault. Gives the one in use.
create function public.push_signing_key(new_key text default null) returns text language plpgsql security definer set search_path = '' as $$
declare kept text;
begin
  perform pg_advisory_xact_lock(hashtext('push_signing_key'));
  select s.decrypted_secret into kept from vault.decrypted_secrets s where s.name = 'push_signing_key';
  if kept is null and new_key is not null then
    perform vault.create_secret(new_key, 'push_signing_key');
    kept := new_key;
  end if;
  return kept;
end $$;
revoke execute on function public.claim_reminders(text), public.push_signing_key(text) from public, anon, authenticated;
grant execute on function public.claim_reminders(text), public.push_signing_key(text) to service_role;

-- Calls the function, but only when something is due. `project_url` is put in the Vault by hand: see supabase/README.md.
create function private.send_reminders() returns void language plpgsql set search_path = '' as $$
declare url text;
begin
  if not exists (select 1 from private.due_reminders()) then return; end if;
  select s.decrypted_secret into url from vault.decrypted_secrets s where s.name = 'project_url';
  if url is null then raise exception 'project_url is not in the Vault'; end if;
  perform net.http_post(url := url || '/functions/v1/send-reminders', body := '{}'::jsonb, timeout_milliseconds := 30000,
    headers := jsonb_build_object('content-type', 'application/json',
      'x-reminder-key', (select s.decrypted_secret from vault.decrypted_secrets s where s.name = 'reminder_call_key')));
end $$;
revoke execute on function private.reminder_day(time, text), private.studied_enough(jsonb, date), private.due_reminders(), private.send_reminders()
  from public, anon, authenticated;

do $$ begin
  perform vault.create_secret(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'reminder_call_key');
  -- A plain Postgres, as in the tests, has neither of these.
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') and exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_net with schema extensions;
    create extension if not exists pg_cron with schema pg_catalog;
    perform cron.schedule('send-reminders', '* * * * *', 'select private.send_reminders()');
    -- A job every minute leaves a row every minute.
    perform cron.schedule('tidy-job-history', '37 3 * * *', $j$delete from cron.job_run_details where end_time < now() - interval '7 days'$j$);
  else
    raise notice 'no pg_cron or pg_net here, so reminders are not scheduled';
  end if;
end $$;
