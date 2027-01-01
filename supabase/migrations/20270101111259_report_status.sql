-- Basic issue tracking for reports, with the statuses GitHub issues have. A new report is open.
-- Only the project's owner sets these: the app may add a report's id, kind, text and context, and can't read any of it.
alter table public.feedback
  add column status text not null default 'open' check (status in ('open', 'closed')),
  add column resolution text check (char_length(resolution) between 1 and 1000),   -- what was done about it
  add column resolved_at timestamptz,
  -- Closed means both are filled in. Opening a report again means clearing both.
  add constraint feedback_resolved check (
    (status = 'open' and resolution is null and resolved_at is null)
    or (status = 'closed' and resolution is not null and resolved_at is not null));
