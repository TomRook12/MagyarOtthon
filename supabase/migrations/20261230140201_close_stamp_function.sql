-- Supabase grants new functions to these roles directly, so revoking from public was not enough.
revoke execute on function public.stamp_progress() from anon, authenticated;
