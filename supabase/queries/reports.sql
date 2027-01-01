-- What people have reported: open ones first, then newest first.
-- To close one:  update public.feedback set status = 'closed', resolution = 'what was done', resolved_at = now() where id = '...';
-- To open it again:  update public.feedback set status = 'open', resolution = null, resolved_at = null where id = '...';
select f.status, f.created_at, f.kind, f.text, f.context, u.email, f.resolution, f.resolved_at, f.id
from public.feedback f join auth.users u on u.id = f.user_id
order by f.status = 'closed', f.created_at desc limit 100;
