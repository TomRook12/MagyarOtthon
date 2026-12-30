-- Accounts, synced progress, usage and feedback. See docs/specs/accounts-and-sync.md.
-- Row-level security is what protects this data: the key in the app is public.

create table public.progress (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 1000000 and not data ? 'report'),
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key,                       -- made on the phone, so a retry cannot add a second copy
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name in ('step_started', 'step_finished', 'step_left')),
  step_id text not null check (char_length(step_id) between 1 and 80),
  build text not null check (char_length(build) <= 40),
  happened_at timestamptz not null,
  received_at timestamptz not null default now()
);
create index events_user_id on public.events (user_id, happened_at);

create table public.feedback (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('bug', 'hungarian', 'idea')),
  text text not null check (char_length(text) between 1 and 1000),
  context jsonb not null default '[]' check (jsonb_typeof(context) = 'array' and octet_length(context::text) <= 4000),
  created_at timestamptz not null default now()
);
create index feedback_user_id on public.feedback (user_id);

-- The server, not the phone, counts versions and stamps times.
-- The phone updates "where version = <last seen>", so a change made elsewhere is never overwritten unseen.
create function public.stamp_progress() returns trigger language plpgsql set search_path = '' as $$
begin
  new.version := case when tg_op = 'INSERT' then 1 else old.version + 1 end;
  new.updated_at := now();
  return new;
end $$;
revoke execute on function public.stamp_progress() from public;
create trigger stamp_progress before insert or update on public.progress
  for each row execute function public.stamp_progress();

alter table public.progress enable row level security;
alter table public.events enable row level security;
alter table public.feedback enable row level security;

-- Start from nothing, then allow only what the app does. Signed-out visitors get no access at all.
revoke all on public.progress, public.events, public.feedback from anon, authenticated;
grant select on public.progress to authenticated;
grant insert (data), update (data) on public.progress to authenticated;
grant insert (id, name, step_id, build, happened_at) on public.events to authenticated;
grant insert (id, kind, text, context) on public.feedback to authenticated;

create policy "read own progress" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own progress" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own progress" on public.progress for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "add own events" on public.events for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "add own feedback" on public.feedback for insert to authenticated with check ((select auth.uid()) = user_id);
