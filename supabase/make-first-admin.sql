-- Replace the email below with the email you used to create your own Supabase user.
-- Run this only AFTER you create that user in Authentication > Users.
update public.profiles
set role = 'admin', full_name = 'Randy Nyambaka'
where email = 'REPLACE_WITH_YOUR_LOGIN_EMAIL';
