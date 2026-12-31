-- For each Step: how many people it was the last one they finished, and how often it was started but not finished.
-- Covers only people who turned on "Share how I use the app". Closing the app part way counts as not finished.
with last_finished as (
  select distinct on (user_id) user_id, step_id from public.events where name = 'step_finished' order by user_id, happened_at desc
),
steps as (
  select step_id, count(distinct user_id) as people,
    count(*) filter (where name = 'step_started') as started,
    count(*) filter (where name = 'step_finished') as finished
  from public.events group by step_id
)
select s.step_id, s.people, s.started, s.finished, greatest(s.started - s.finished, 0) as not_finished,
  (select count(*) from last_finished l where l.step_id = s.step_id) as last_step_for
from steps s order by last_step_for desc, not_finished desc, s.step_id;
