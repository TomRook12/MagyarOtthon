-- How many people signed up, and how many practised in the last 7 days?
-- Of those who joined four to five weeks ago, how many practised in the last 7 days?
-- Counts everyone signed in, from their backed-up progress. People who never sign in are not counted.
with people as (
  select u.created_at,
    exists (
      select 1 from jsonb_array_elements_text(case when jsonb_typeof(p.data -> 'days') = 'array' then p.data -> 'days' else '[]' end) as d (day)
      where d.day > to_char(now() - interval '7 days', 'YYYY-MM-DD')
    ) as active
  from auth.users u left join public.progress p on p.user_id = u.id
)
select count(*) as signed_up,
  count(*) filter (where active) as practised_last_7_days,
  count(*) filter (where joined_then) as joined_4_weeks_ago,
  count(*) filter (where joined_then and active) as of_those_practised_last_7_days
from (select *, created_at > now() - interval '35 days' and created_at <= now() - interval '28 days' as joined_then from people) x;
