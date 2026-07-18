-- CYBER HOUND OS - SETTER OPERATIONS UPGRADE
-- Run this entire file once in Supabase > SQL Editor.

create extension if not exists "pgcrypto";

alter table public.leads add column if not exists prospect_email text;
alter table public.leads add column if not exists assigned_at timestamptz;
alter table public.leads add column if not exists assignment_batch_date date;

alter table public.appointments add column if not exists prospect_name text;
alter table public.appointments add column if not exists prospect_email text;
alter table public.appointments add column if not exists calendly_event_url text;
alter table public.appointments add column if not exists meeting_url text;

create table if not exists public.playbook_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  eyebrow text not null,
  body text not null,
  script text not null,
  media_url text,
  icon_name text not null default 'MessageCircle',
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lead_distribution_settings (
  id integer primary key default 1 check (id = 1),
  daily_leads_per_setter integer not null default 100 check (daily_leads_per_setter > 0),
  assignment_hour integer not null default 8 check (assignment_hour between 0 and 23),
  warning_email text not null default 'Randy@CyberHoundSec.com',
  auto_distribution_enabled boolean not null default true,
  timezone text not null default 'America/Chicago',
  last_distribution_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.lead_distribution_settings(id, daily_leads_per_setter, assignment_hour, warning_email, auto_distribution_enabled)
values (1, 100, 8, 'Randy@CyberHoundSec.com', true)
on conflict (id) do nothing;

insert into public.playbook_items(title, eyebrow, body, script, icon_name, position)
select * from (values
  ('Create familiarity','Warm up','Engage with one real detail from a recent post. Recognition comes before the request.','Comment formula: genuine reaction + one specific detail from the post.','MousePointerClick',1),
  ('Make the connection natural','48 hours later','Reference the conversation or post where they may remember your name.','Hey [First Name], it’s [Your Name] here from your post about [topic]. Thought it made a lot of sense, so I wanted to connect.','MessageCircle',2),
  ('Put a face to the name','After acceptance','Keep the video short, specific, and pressure-free.','Hey [First Name], [Your Name] here. Just wanted to put a face to the name since we connected. I noticed [specific observation]. I put together a quick cybersecurity risk snapshot. Happy to send it over—no strings attached.','Video',3),
  ('Reopen the conversation','72 hours later','A relaxed question is easier to answer than another pitch.','Hey [First Name], just wanted to check in. Was this interesting, or did I completely miss the mark?','Waves',4)
) as seed(title, eyebrow, body, script, icon_name, position)
where not exists (select 1 from public.playbook_items);

create index if not exists leads_unassigned_inventory_idx on public.leads(stage, assigned_setter_id, created_at);
create index if not exists leads_assignment_batch_idx on public.leads(assignment_batch_date, assigned_setter_id);
create index if not exists playbook_position_idx on public.playbook_items(position);

-- Reuse the updated-at function from the original setup.
drop trigger if exists playbook_set_updated_at on public.playbook_items;
create trigger playbook_set_updated_at before update on public.playbook_items
for each row execute function public.set_updated_at();

drop trigger if exists distribution_settings_set_updated_at on public.lead_distribution_settings;
create trigger distribution_settings_set_updated_at before update on public.lead_distribution_settings
for each row execute function public.set_updated_at();

alter table public.playbook_items enable row level security;
alter table public.lead_distribution_settings enable row level security;

-- Everyone logged in can read the official playbook; only admins can change it.
drop policy if exists playbook_select on public.playbook_items;
create policy playbook_select on public.playbook_items for select to authenticated using (is_active = true or public.current_user_role() = 'admin');
drop policy if exists playbook_admin_insert on public.playbook_items;
create policy playbook_admin_insert on public.playbook_items for insert to authenticated with check (public.current_user_role() = 'admin');
drop policy if exists playbook_admin_update on public.playbook_items;
create policy playbook_admin_update on public.playbook_items for update to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');
drop policy if exists playbook_admin_delete on public.playbook_items;
create policy playbook_admin_delete on public.playbook_items for delete to authenticated using (public.current_user_role() = 'admin');

-- Distribution settings are admin-only.
drop policy if exists distribution_settings_admin_select on public.lead_distribution_settings;
create policy distribution_settings_admin_select on public.lead_distribution_settings for select to authenticated using (public.current_user_role() = 'admin');
drop policy if exists distribution_settings_admin_update on public.lead_distribution_settings;
create policy distribution_settings_admin_update on public.lead_distribution_settings for update to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');

create or replace function public.get_lead_inventory_status()
returns table (
  active_setters integer,
  daily_leads_per_setter integer,
  unassigned_leads integer,
  needed_for_next_run integer,
  inventory_days integer,
  last_distribution_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    (select count(*)::integer from public.profiles where role = 'setter' and is_active = true),
    s.daily_leads_per_setter,
    (select count(*)::integer from public.leads where assigned_setter_id is null and stage = 'new_lead'),
    ((select count(*)::integer from public.profiles where role = 'setter' and is_active = true) * s.daily_leads_per_setter),
    case when ((select count(*) from public.profiles where role = 'setter' and is_active = true) * s.daily_leads_per_setter) = 0 then 0
      else floor((select count(*) from public.leads where assigned_setter_id is null and stage = 'new_lead')::numeric /
        ((select count(*) from public.profiles where role = 'setter' and is_active = true) * s.daily_leads_per_setter))::integer end,
    s.last_distribution_at
  from public.lead_distribution_settings s where s.id = 1;
$$;

grant execute on function public.get_lead_inventory_status() to authenticated;

create or replace function public.distribute_daily_leads(p_per_setter integer default null)
returns table (
  distributed boolean,
  active_setters integer,
  per_setter integer,
  needed_today integer,
  available_before integer,
  assigned_count integer,
  remaining_unassigned integer,
  needed_for_next_run integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_per integer;
  v_setters integer;
  v_needed integer;
  v_available integer;
  v_assigned integer := 0;
  v_rows integer := 0;
  v_setter record;
begin
  select coalesce(p_per_setter, daily_leads_per_setter) into v_per from public.lead_distribution_settings where id = 1;
  select count(*)::integer into v_setters from public.profiles where role = 'setter' and is_active = true;
  v_needed := v_setters * v_per;
  select count(*)::integer into v_available from public.leads where assigned_setter_id is null and stage = 'new_lead';

  if v_setters = 0 or v_available < v_needed then
    return query select false, v_setters, v_per, v_needed, v_available, 0, v_available, v_needed;
    return;
  end if;

  for v_setter in select id from public.profiles where role = 'setter' and is_active = true order by created_at, id loop
    with chosen as (
      select id from public.leads
      where assigned_setter_id is null and stage = 'new_lead'
      order by created_at, id
      limit v_per
      for update skip locked
    )
    update public.leads l
      set assigned_setter_id = v_setter.id,
          assigned_at = now(),
          assignment_batch_date = current_date,
          stage = 'engage_today',
          next_action_at = now()
    where l.id in (select id from chosen);
    get diagnostics v_rows = row_count;
    v_assigned := v_assigned + v_rows;
  end loop;

  update public.lead_distribution_settings set last_distribution_at = now() where id = 1;
  select count(*)::integer into v_available from public.leads where assigned_setter_id is null and stage = 'new_lead';
  return query select true, v_setters, v_per, v_needed, v_needed + v_available, v_assigned, v_available, v_needed;
end;
$$;

revoke all on function public.distribute_daily_leads(integer) from public;
grant execute on function public.distribute_daily_leads(integer) to service_role;
