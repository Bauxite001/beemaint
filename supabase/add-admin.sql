-- Gives one person access to the dashboard.
-- 1. Supabase > Authentication > Users > Add user (tick "Auto confirm user").
-- 2. Put that email address below and run this in the SQL editor.
insert into public.admins (user_id)
select id from auth.users where email = 'owner@example.com'
on conflict do nothing
returning user_id; -- One row means it worked. No rows means no such user, or already an admin.
