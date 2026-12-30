-- What people have reported, newest first.
select f.created_at, f.kind, f.text, f.context, u.email
from public.feedback f join auth.users u on u.id = f.user_id
order by f.created_at desc limit 100;
