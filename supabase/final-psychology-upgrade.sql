-- CYBER HOUND OS - FINAL SETTER PERFORMANCE UPGRADE
-- Safe to run after setup.sql and setter-operations-upgrade.sql.

alter table public.leads add column if not exists last_reply_type text;
alter table public.leads add column if not exists last_reply_at timestamptz;
alter table public.appointments add column if not exists calendly_invitee_uri text;

create unique index if not exists appointments_calendly_invitee_uri_unique
on public.appointments(calendly_invitee_uri)
where calendly_invitee_uri is not null;

-- Allow system-wide admin notifications with user_id null.
drop policy if exists notifications_select on public.notifications;
create policy notifications_select on public.notifications
for select to authenticated
using (
  user_id = auth.uid()
  or (user_id is null and public.current_user_role() = 'admin')
  or public.current_user_role() = 'admin'
);

drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications
for update to authenticated
using (
  user_id = auth.uid()
  or (user_id is null and public.current_user_role() = 'admin')
  or public.current_user_role() = 'admin'
)
with check (
  user_id = auth.uid()
  or (user_id is null and public.current_user_role() = 'admin')
  or public.current_user_role() = 'admin'
);

-- Keeps activity metrics fast and accurate.
create index if not exists activities_created_at_idx on public.activities(created_at desc);
create index if not exists activities_action_type_idx on public.activities(action_type);
create index if not exists leads_last_reply_at_idx on public.leads(last_reply_at desc);
