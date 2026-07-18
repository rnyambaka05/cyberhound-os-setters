-- CYBER HOUND LINKEDIN SETTER CRM - COMPLETE DATABASE SETUP
-- Run this entire file once in Supabase > SQL Editor > New query.

create extension if not exists "pgcrypto";

do $$ begin
  create type public.user_role as enum ('admin','setter','closer');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.lead_stage as enum (
    'new_lead',
    'engage_today',
    'waiting_48_hours',
    'send_connection_request',
    'waiting_for_acceptance',
    'send_video',
    'waiting_72_hours',
    'follow_up',
    'appointment_booked',
    'not_interested'
  );
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role public.user_role not null default 'setter',
  start_date date not null default current_date,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text,
  company_name text not null,
  decision_maker_title text not null,
  linkedin_url text not null,
  recent_post_url text,
  recent_post_topic text,
  industry text not null default 'Accounting',
  assigned_setter_id uuid references public.profiles(id) on delete set null,
  stage public.lead_stage not null default 'new_lead',
  next_action_at timestamptz,
  engaged_at timestamptz,
  connection_sent_at timestamptz,
  connection_accepted_at timestamptz,
  video_sent_at timestamptz,
  follow_up_sent_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  setter_id uuid not null references public.profiles(id) on delete cascade,
  closer_id uuid references public.profiles(id) on delete set null,
  business_name text not null,
  meeting_time timestamptz not null,
  qualified boolean not null default true,
  status text not null default 'booked',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  lead_id uuid references public.leads(id) on delete cascade,
  action_type text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.setter_goals (
  id uuid primary key default gen_random_uuid(),
  setter_id uuid not null references public.profiles(id) on delete cascade,
  week_number integer not null,
  daily_engagement_goal integer not null default 20,
  weekly_appointment_goal integer not null default 2,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (setter_id, week_number)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists leads_assigned_setter_idx on public.leads(assigned_setter_id);
create index if not exists leads_stage_idx on public.leads(stage);
create index if not exists leads_next_action_idx on public.leads(next_action_at);
create index if not exists appointments_setter_idx on public.appointments(setter_id);
create index if not exists appointments_meeting_time_idx on public.appointments(meeting_time);
create index if not exists activities_user_idx on public.activities(user_id);
create index if not exists activities_lead_idx on public.activities(lead_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at before update on public.leads
for each row execute function public.set_updated_at();

drop trigger if exists appointments_set_updated_at on public.appointments;
create trigger appointments_set_updated_at before update on public.appointments
for each row execute function public.set_updated_at();

drop trigger if exists goals_set_updated_at on public.setter_goals;
create trigger goals_set_updated_at before update on public.setter_goals
for each row execute function public.set_updated_at();

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles(id, full_name, email, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name',''), split_part(new.email,'@',1)),
    new.email,
    case
      when new.raw_user_meta_data->>'role' in ('admin','setter','closer')
        then (new.raw_user_meta_data->>'role')::public.user_role
      else 'setter'::public.user_role
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.appointments enable row level security;
alter table public.activities enable row level security;
alter table public.setter_goals enable row level security;
alter table public.notifications enable row level security;

-- PROFILES
DROP POLICY IF EXISTS profiles_select ON public.profiles;
CREATE POLICY profiles_select ON public.profiles
FOR SELECT TO authenticated
USING (id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS profiles_update ON public.profiles;
CREATE POLICY profiles_update ON public.profiles
FOR UPDATE TO authenticated
USING (id = auth.uid() OR public.current_user_role() = 'admin')
WITH CHECK (id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS profiles_admin_insert ON public.profiles;
CREATE POLICY profiles_admin_insert ON public.profiles
FOR INSERT TO authenticated
WITH CHECK (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS profiles_admin_delete ON public.profiles;
CREATE POLICY profiles_admin_delete ON public.profiles
FOR DELETE TO authenticated
USING (public.current_user_role() = 'admin');

-- LEADS
DROP POLICY IF EXISTS leads_select ON public.leads;
CREATE POLICY leads_select ON public.leads
FOR SELECT TO authenticated
USING (assigned_setter_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS leads_insert ON public.leads;
CREATE POLICY leads_insert ON public.leads
FOR INSERT TO authenticated
WITH CHECK (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS leads_update ON public.leads;
CREATE POLICY leads_update ON public.leads
FOR UPDATE TO authenticated
USING (assigned_setter_id = auth.uid() OR public.current_user_role() = 'admin')
WITH CHECK (assigned_setter_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS leads_delete ON public.leads;
CREATE POLICY leads_delete ON public.leads
FOR DELETE TO authenticated
USING (public.current_user_role() = 'admin');

-- APPOINTMENTS
DROP POLICY IF EXISTS appointments_select ON public.appointments;
CREATE POLICY appointments_select ON public.appointments
FOR SELECT TO authenticated
USING (
  setter_id = auth.uid()
  OR closer_id = auth.uid()
  OR public.current_user_role() = 'admin'
);

DROP POLICY IF EXISTS appointments_insert ON public.appointments;
CREATE POLICY appointments_insert ON public.appointments
FOR INSERT TO authenticated
WITH CHECK (setter_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS appointments_update ON public.appointments;
CREATE POLICY appointments_update ON public.appointments
FOR UPDATE TO authenticated
USING (
  setter_id = auth.uid()
  OR closer_id = auth.uid()
  OR public.current_user_role() = 'admin'
)
WITH CHECK (
  setter_id = auth.uid()
  OR closer_id = auth.uid()
  OR public.current_user_role() = 'admin'
);

DROP POLICY IF EXISTS appointments_delete ON public.appointments;
CREATE POLICY appointments_delete ON public.appointments
FOR DELETE TO authenticated
USING (public.current_user_role() = 'admin');

-- ACTIVITIES
DROP POLICY IF EXISTS activities_select ON public.activities;
CREATE POLICY activities_select ON public.activities
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS activities_insert ON public.activities;
CREATE POLICY activities_insert ON public.activities
FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid() OR public.current_user_role() = 'admin');

-- GOALS
DROP POLICY IF EXISTS goals_select ON public.setter_goals;
CREATE POLICY goals_select ON public.setter_goals
FOR SELECT TO authenticated
USING (setter_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS goals_admin_write ON public.setter_goals;
CREATE POLICY goals_admin_write ON public.setter_goals
FOR ALL TO authenticated
USING (public.current_user_role() = 'admin')
WITH CHECK (public.current_user_role() = 'admin');

-- NOTIFICATIONS
DROP POLICY IF EXISTS notifications_select ON public.notifications;
CREATE POLICY notifications_select ON public.notifications
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS notifications_update ON public.notifications;
CREATE POLICY notifications_update ON public.notifications
FOR UPDATE TO authenticated
USING (user_id = auth.uid() OR public.current_user_role() = 'admin')
WITH CHECK (user_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS notifications_admin_insert ON public.notifications;
CREATE POLICY notifications_admin_insert ON public.notifications
FOR INSERT TO authenticated
WITH CHECK (public.current_user_role() = 'admin');

-- AVATAR STORAGE
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

DROP POLICY IF EXISTS "Public avatar images" ON storage.objects;
CREATE POLICY "Public avatar images" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users upload own avatar" ON storage.objects;
CREATE POLICY "Users upload own avatar" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "Users update own avatar" ON storage.objects;
CREATE POLICY "Users update own avatar" ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "Users delete own avatar" ON storage.objects;
CREATE POLICY "Users delete own avatar" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
