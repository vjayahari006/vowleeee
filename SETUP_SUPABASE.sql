-- VOWLEE admin bootstrap (only needed if the automatic email trigger did not add the admin row)
-- Run in Supabase Dashboard > SQL Editor after the admin email has signed in once.
insert into public.admin_users (user_id)
select id from auth.users
where lower(email) = 'massjayahari@gmail.com'
on conflict (user_id) do nothing;
