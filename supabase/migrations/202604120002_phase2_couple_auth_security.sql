create extension if not exists pgcrypto;

drop table if exists public.calendar_events cascade;
drop table if exists public.note_items cascade;
drop table if exists public.photo_items cascade;
drop table if exists public.wall_items cascade;
drop table if exists public.relationship_settings cascade;
drop table if exists public.notifications cascade;
drop table if exists public.device_tokens cascade;
drop table if exists public.holiday_dates cascade;
drop table if exists public.couple_members cascade;
drop table if exists public.couples cascade;
drop table if exists public.holiday_presets cascade;
drop table if exists public.board_items cascade;
drop table if exists public.profiles cascade;

drop function if exists public.create_couple_space(text, text, date, date);
drop function if exists public.join_couple_space_by_code(text, text, date);
drop function if exists public.generate_invite_code();
drop function if exists public.can_access_wall_item(uuid);
drop function if exists public.storage_object_couple_id(text);
drop function if exists public.assert_couple_member_limit();
drop function if exists public.enforce_note_item_parent_type();
drop function if exists public.enforce_photo_item_parent_type();
drop function if exists public.handle_new_user();
drop function if exists public.set_wall_item_updated_at_and_version();
drop function if exists public.set_updated_at();
drop function if exists public.is_couple_member(uuid);

drop type if exists public.calendar_event_type cascade;
drop type if exists public.couple_member_role cascade;
drop type if exists public.device_platform cascade;
drop type if exists public.holiday_category cascade;
drop type if exists public.note_item_type cascade;
drop type if exists public.notification_channel cascade;
drop type if exists public.notification_status cascade;
drop type if exists public.notification_type cascade;
drop type if exists public.wall_item_type cascade;

create type public.couple_member_role as enum ('owner', 'partner');
create type public.wall_item_type as enum ('sticky', 'letter', 'diary', 'photo');
create type public.note_item_type as enum ('sticky', 'letter', 'diary');
create type public.calendar_event_type as enum ('birthday', 'birthday-reminder', 'anniversary', 'holiday', 'custom');
create type public.holiday_category as enum ('public', 'cultural', 'romantic');
create type public.notification_type as enum ('birthday-reminder', 'birthday-day', 'anniversary', 'system');
create type public.notification_channel as enum ('in_app', 'email', 'push');
create type public.notification_status as enum ('pending', 'sent', 'failed', 'read', 'dismissed');
create type public.device_platform as enum ('ios', 'android', 'web');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.couples (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique default upper(encode(gen_random_bytes(4), 'hex')),
  title text not null,
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint couples_invite_code_length check (char_length(invite_code) = 8),
  constraint couples_invite_code_upper check (invite_code = upper(invite_code))
);

create table public.couple_members (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  member_role public.couple_member_role not null,
  display_name text not null,
  birth_date date,
  joined_at timestamptz not null default timezone('utc', now()),
  unique (couple_id, member_role)
);

create table public.relationship_settings (
  couple_id uuid primary key references public.couples (id) on delete cascade,
  relationship_start_date date not null,
  holiday_region text not null default 'VN',
  timezone text not null default 'Asia/Ho_Chi_Minh',
  birthday_reminder_days_before integer not null default 7,
  birthday_reminder_on_day boolean not null default true,
  loading_cover_path text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint relationship_settings_holiday_region_length check (char_length(holiday_region) between 2 and 16),
  constraint relationship_settings_timezone_length check (char_length(timezone) between 1 and 64),
  constraint relationship_settings_birthday_days check (birthday_reminder_days_before between 0 and 30)
);

create table public.wall_items (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  item_type public.wall_item_type not null,
  created_by uuid not null references public.profiles (id) on delete cascade,
  normalized_x numeric(6, 5) not null check (normalized_x >= 0 and normalized_x <= 1),
  normalized_y numeric(6, 5) not null check (normalized_y >= 0 and normalized_y <= 1),
  rotation_deg numeric(6, 2) not null default 0,
  z_index integer not null default 0,
  string_id text not null,
  width_ratio numeric(6, 5) not null check (width_ratio > 0 and width_ratio <= 1),
  height_ratio numeric(6, 5) not null check (height_ratio > 0 and height_ratio <= 1),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  version integer not null default 1,
  constraint wall_items_rotation_range check (rotation_deg between -30 and 30),
  constraint wall_items_string_id_length check (char_length(string_id) between 1 and 80),
  constraint wall_items_version_positive check (version > 0)
);

create table public.note_items (
  wall_item_id uuid primary key references public.wall_items (id) on delete cascade,
  note_type public.note_item_type not null,
  title text,
  body text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint note_items_title_length check (title is null or char_length(title) <= 120),
  constraint note_items_body_length check (char_length(body) between 1 and 4000)
);

create table public.photo_items (
  wall_item_id uuid primary key references public.wall_items (id) on delete cascade,
  storage_path text not null,
  alt_text text,
  date_text text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint photo_items_storage_path_length check (char_length(storage_path) between 1 and 1024),
  constraint photo_items_alt_text_length check (alt_text is null or char_length(alt_text) <= 160),
  constraint photo_items_date_text_length check (date_text is null or char_length(date_text) <= 48)
);

create table public.holiday_dates (
  id uuid primary key default gen_random_uuid(),
  country_code text not null default 'VN',
  holiday_date date not null,
  slug text not null,
  local_name text not null,
  english_name text not null,
  category public.holiday_category not null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (country_code, holiday_date, slug),
  constraint holiday_dates_country_code_length check (char_length(country_code) between 2 and 8),
  constraint holiday_dates_slug_length check (char_length(slug) between 1 and 80)
);

create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  event_type public.calendar_event_type not null,
  title text not null,
  description text,
  event_date date not null,
  recurrence_rule text,
  source_member_id uuid references public.couple_members (id) on delete set null,
  holiday_date_id uuid references public.holiday_dates (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint calendar_events_title_length check (char_length(title) between 1 and 140),
  constraint calendar_events_description_length check (description is null or char_length(description) <= 240),
  constraint calendar_events_recurrence_length check (recurrence_rule is null or char_length(recurrence_rule) <= 120)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  recipient_user_id uuid not null references public.profiles (id) on delete cascade,
  notification_type public.notification_type not null,
  channel public.notification_channel not null default 'in_app',
  status public.notification_status not null default 'pending',
  title text not null,
  body text not null,
  payload jsonb not null default '{}'::jsonb,
  scheduled_for timestamptz not null,
  sent_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  constraint notifications_title_length check (char_length(title) between 1 and 140),
  constraint notifications_body_length check (char_length(body) between 1 and 4000)
);

create table public.device_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform public.device_platform not null,
  token text not null unique,
  device_label text,
  last_seen_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint device_tokens_token_length check (char_length(token) between 1 and 512),
  constraint device_tokens_label_length check (device_label is null or char_length(device_label) <= 120)
);

create index couple_members_couple_id_idx on public.couple_members (couple_id);
create index wall_items_couple_id_idx on public.wall_items (couple_id);
create index wall_items_created_by_idx on public.wall_items (created_by);
create index calendar_events_couple_id_event_date_idx on public.calendar_events (couple_id, event_date);
create index notifications_recipient_user_id_scheduled_for_idx on public.notifications (recipient_user_id, scheduled_for);
create index holiday_dates_country_code_holiday_date_idx on public.holiday_dates (country_code, holiday_date);
create index device_tokens_user_id_idx on public.device_tokens (user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.set_wall_item_updated_at_and_version()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  new.version = old.version + 1;
  return new;
end;
$$;

create or replace function public.generate_invite_code()
returns text
language plpgsql
as $$
declare
  generated_code text;
begin
  loop
    generated_code := upper(encode(gen_random_bytes(4), 'hex'));

    exit when not exists (
      select 1
      from public.couples
      where invite_code = generated_code
    );
  end loop;

  return generated_code;
end;
$$;

alter table public.couples alter column invite_code set default public.generate_invite_code();

create or replace function public.is_couple_member(target_couple_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.couple_members
    where couple_id = target_couple_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.can_access_wall_item(target_wall_item_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.wall_items
    where id = target_wall_item_id
      and public.is_couple_member(couple_id)
  );
$$;

create or replace function public.storage_object_couple_id(object_name text)
returns uuid
language plpgsql
immutable
as $$
declare
  folder_parts text[];
begin
  folder_parts := storage.foldername(object_name);

  if array_length(folder_parts, 1) < 2 then
    return null;
  end if;

  if folder_parts[1] <> 'couples' then
    return null;
  end if;

  return folder_parts[2]::uuid;
exception
  when invalid_text_representation then
    return null;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'K&A member'
    )
  )
  on conflict (id) do update
  set
    email = excluded.email,
    updated_at = timezone('utc', now());

  return new;
end;
$$;

create or replace function public.assert_couple_member_limit()
returns trigger
language plpgsql
as $$
declare
  current_member_count integer;
begin
  select count(*)
  into current_member_count
  from public.couple_members
  where couple_id = new.couple_id
    and id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);

  if current_member_count >= 2 then
    raise exception 'This couple space already has two members.';
  end if;

  return new;
end;
$$;

create or replace function public.enforce_note_item_parent_type()
returns trigger
language plpgsql
as $$
declare
  parent_type public.wall_item_type;
begin
  select item_type
  into parent_type
  from public.wall_items
  where id = new.wall_item_id;

  if parent_type is distinct from new.note_type::public.wall_item_type then
    raise exception 'Note subtype must match its wall item type.';
  end if;

  return new;
end;
$$;

create or replace function public.enforce_photo_item_parent_type()
returns trigger
language plpgsql
as $$
declare
  parent_type public.wall_item_type;
begin
  select item_type
  into parent_type
  from public.wall_items
  where id = new.wall_item_id;

  if parent_type <> 'photo' then
    raise exception 'Photo items must attach to photo wall items.';
  end if;

  return new;
end;
$$;

create or replace function public.create_couple_space(
  p_display_name text,
  p_couple_title text,
  p_relationship_start_date date,
  p_birth_date date default null
)
returns table (couple_id uuid, invite_code text)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  created_couple_id uuid;
  created_invite_code text;
begin
  if current_user_id is null then
    raise exception 'Authentication is required.';
  end if;

  if exists (
    select 1
    from public.couple_members
    where user_id = current_user_id
  ) then
    raise exception 'You are already connected to a couple space.';
  end if;

  insert into public.profiles (id, display_name)
  values (current_user_id, trim(p_display_name))
  on conflict (id) do update
  set
    display_name = excluded.display_name,
    updated_at = timezone('utc', now());

  insert into public.couples (title, created_by)
  values (trim(p_couple_title), current_user_id)
  returning id, invite_code into created_couple_id, created_invite_code;

  insert into public.relationship_settings (couple_id, relationship_start_date)
  values (created_couple_id, p_relationship_start_date);

  insert into public.couple_members (couple_id, user_id, member_role, display_name, birth_date)
  values (created_couple_id, current_user_id, 'owner', trim(p_display_name), p_birth_date);

  return query
  select created_couple_id, created_invite_code;
end;
$$;

create or replace function public.join_couple_space_by_code(
  p_display_name text,
  p_invite_code text,
  p_birth_date date default null
)
returns table (couple_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  target_couple_id uuid;
begin
  if current_user_id is null then
    raise exception 'Authentication is required.';
  end if;

  if exists (
    select 1
    from public.couple_members
    where user_id = current_user_id
  ) then
    raise exception 'You are already connected to a couple space.';
  end if;

  select id
  into target_couple_id
  from public.couples
  where invite_code = regexp_replace(upper(trim(p_invite_code)), '[^A-Z0-9]', '', 'g');

  if target_couple_id is null then
    raise exception 'Invite code not found.';
  end if;

  if (
    select count(*)
    from public.couple_members
    where couple_id = target_couple_id
  ) >= 2 then
    raise exception 'This couple space is already full.';
  end if;

  insert into public.profiles (id, display_name)
  values (current_user_id, trim(p_display_name))
  on conflict (id) do update
  set
    display_name = excluded.display_name,
    updated_at = timezone('utc', now());

  insert into public.couple_members (couple_id, user_id, member_role, display_name, birth_date)
  values (target_couple_id, current_user_id, 'partner', trim(p_display_name), p_birth_date);

  return query
  select target_couple_id;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists couples_set_updated_at on public.couples;
create trigger couples_set_updated_at
before update on public.couples
for each row
execute function public.set_updated_at();

drop trigger if exists relationship_settings_set_updated_at on public.relationship_settings;
create trigger relationship_settings_set_updated_at
before update on public.relationship_settings
for each row
execute function public.set_updated_at();

drop trigger if exists note_items_set_updated_at on public.note_items;
create trigger note_items_set_updated_at
before update on public.note_items
for each row
execute function public.set_updated_at();

drop trigger if exists photo_items_set_updated_at on public.photo_items;
create trigger photo_items_set_updated_at
before update on public.photo_items
for each row
execute function public.set_updated_at();

drop trigger if exists device_tokens_set_updated_at on public.device_tokens;
create trigger device_tokens_set_updated_at
before update on public.device_tokens
for each row
execute function public.set_updated_at();

drop trigger if exists wall_items_set_updated_at on public.wall_items;
create trigger wall_items_set_updated_at
before update on public.wall_items
for each row
execute function public.set_wall_item_updated_at_and_version();

drop trigger if exists couple_members_limit_guard on public.couple_members;
create trigger couple_members_limit_guard
before insert or update on public.couple_members
for each row
execute function public.assert_couple_member_limit();

drop trigger if exists note_items_parent_type_guard on public.note_items;
create trigger note_items_parent_type_guard
before insert or update on public.note_items
for each row
execute function public.enforce_note_item_parent_type();

drop trigger if exists photo_items_parent_type_guard on public.photo_items;
create trigger photo_items_parent_type_guard
before insert or update on public.photo_items
for each row
execute function public.enforce_photo_item_parent_type();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

insert into storage.buckets (id, name, public)
values ('couple-media', 'couple-media', false)
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.profiles force row level security;
alter table public.couples enable row level security;
alter table public.couples force row level security;
alter table public.couple_members enable row level security;
alter table public.couple_members force row level security;
alter table public.relationship_settings enable row level security;
alter table public.relationship_settings force row level security;
alter table public.wall_items enable row level security;
alter table public.wall_items force row level security;
alter table public.note_items enable row level security;
alter table public.note_items force row level security;
alter table public.photo_items enable row level security;
alter table public.photo_items force row level security;
alter table public.calendar_events enable row level security;
alter table public.calendar_events force row level security;
alter table public.holiday_dates enable row level security;
alter table public.holiday_dates force row level security;
alter table public.notifications enable row level security;
alter table public.notifications force row level security;
alter table public.device_tokens enable row level security;
alter table public.device_tokens force row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "couples_select_member" on public.couples;
create policy "couples_select_member"
on public.couples
for select
using (public.is_couple_member(id));

drop policy if exists "couples_update_member" on public.couples;
create policy "couples_update_member"
on public.couples
for update
using (public.is_couple_member(id))
with check (public.is_couple_member(id));

drop policy if exists "couple_members_select_member" on public.couple_members;
create policy "couple_members_select_member"
on public.couple_members
for select
using (public.is_couple_member(couple_id));

drop policy if exists "couple_members_update_self" on public.couple_members;
create policy "couple_members_update_self"
on public.couple_members
for update
using (user_id = auth.uid())
with check (user_id = auth.uid() and public.is_couple_member(couple_id));

drop policy if exists "relationship_settings_select_member" on public.relationship_settings;
create policy "relationship_settings_select_member"
on public.relationship_settings
for select
using (public.is_couple_member(couple_id));

drop policy if exists "relationship_settings_update_member" on public.relationship_settings;
create policy "relationship_settings_update_member"
on public.relationship_settings
for update
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "wall_items_select_member" on public.wall_items;
create policy "wall_items_select_member"
on public.wall_items
for select
using (public.is_couple_member(couple_id));

drop policy if exists "wall_items_insert_member" on public.wall_items;
create policy "wall_items_insert_member"
on public.wall_items
for insert
with check (public.is_couple_member(couple_id) and created_by = auth.uid());

drop policy if exists "wall_items_update_member" on public.wall_items;
create policy "wall_items_update_member"
on public.wall_items
for update
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "wall_items_delete_member" on public.wall_items;
create policy "wall_items_delete_member"
on public.wall_items
for delete
using (public.is_couple_member(couple_id));

drop policy if exists "note_items_select_member" on public.note_items;
create policy "note_items_select_member"
on public.note_items
for select
using (public.can_access_wall_item(wall_item_id));

drop policy if exists "note_items_insert_member" on public.note_items;
create policy "note_items_insert_member"
on public.note_items
for insert
with check (public.can_access_wall_item(wall_item_id));

drop policy if exists "note_items_update_member" on public.note_items;
create policy "note_items_update_member"
on public.note_items
for update
using (public.can_access_wall_item(wall_item_id))
with check (public.can_access_wall_item(wall_item_id));

drop policy if exists "note_items_delete_member" on public.note_items;
create policy "note_items_delete_member"
on public.note_items
for delete
using (public.can_access_wall_item(wall_item_id));

drop policy if exists "photo_items_select_member" on public.photo_items;
create policy "photo_items_select_member"
on public.photo_items
for select
using (public.can_access_wall_item(wall_item_id));

drop policy if exists "photo_items_insert_member" on public.photo_items;
create policy "photo_items_insert_member"
on public.photo_items
for insert
with check (public.can_access_wall_item(wall_item_id));

drop policy if exists "photo_items_update_member" on public.photo_items;
create policy "photo_items_update_member"
on public.photo_items
for update
using (public.can_access_wall_item(wall_item_id))
with check (public.can_access_wall_item(wall_item_id));

drop policy if exists "photo_items_delete_member" on public.photo_items;
create policy "photo_items_delete_member"
on public.photo_items
for delete
using (public.can_access_wall_item(wall_item_id));

drop policy if exists "calendar_events_select_member" on public.calendar_events;
create policy "calendar_events_select_member"
on public.calendar_events
for select
using (public.is_couple_member(couple_id));

drop policy if exists "calendar_events_insert_member" on public.calendar_events;
create policy "calendar_events_insert_member"
on public.calendar_events
for insert
with check (
  public.is_couple_member(couple_id)
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "calendar_events_update_member" on public.calendar_events;
create policy "calendar_events_update_member"
on public.calendar_events
for update
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "calendar_events_delete_member" on public.calendar_events;
create policy "calendar_events_delete_member"
on public.calendar_events
for delete
using (public.is_couple_member(couple_id));

drop policy if exists "holiday_dates_public_read" on public.holiday_dates;
create policy "holiday_dates_public_read"
on public.holiday_dates
for select
using (true);

drop policy if exists "notifications_select_recipient" on public.notifications;
create policy "notifications_select_recipient"
on public.notifications
for select
using (recipient_user_id = auth.uid() and public.is_couple_member(couple_id));

drop policy if exists "notifications_update_recipient" on public.notifications;
create policy "notifications_update_recipient"
on public.notifications
for update
using (recipient_user_id = auth.uid() and public.is_couple_member(couple_id))
with check (recipient_user_id = auth.uid() and public.is_couple_member(couple_id));

drop policy if exists "device_tokens_select_own" on public.device_tokens;
create policy "device_tokens_select_own"
on public.device_tokens
for select
using (user_id = auth.uid());

drop policy if exists "device_tokens_insert_own" on public.device_tokens;
create policy "device_tokens_insert_own"
on public.device_tokens
for insert
with check (user_id = auth.uid());

drop policy if exists "device_tokens_update_own" on public.device_tokens;
create policy "device_tokens_update_own"
on public.device_tokens
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "device_tokens_delete_own" on public.device_tokens;
create policy "device_tokens_delete_own"
on public.device_tokens
for delete
using (user_id = auth.uid());

drop policy if exists "couple_media_select_member" on storage.objects;
create policy "couple_media_select_member"
on storage.objects
for select
using (
  bucket_id = 'couple-media'
  and public.is_couple_member(public.storage_object_couple_id(name))
);

drop policy if exists "couple_media_insert_member" on storage.objects;
create policy "couple_media_insert_member"
on storage.objects
for insert
with check (
  bucket_id = 'couple-media'
  and auth.uid() is not null
  and public.is_couple_member(public.storage_object_couple_id(name))
);

drop policy if exists "couple_media_update_member" on storage.objects;
create policy "couple_media_update_member"
on storage.objects
for update
using (
  bucket_id = 'couple-media'
  and public.is_couple_member(public.storage_object_couple_id(name))
)
with check (
  bucket_id = 'couple-media'
  and public.is_couple_member(public.storage_object_couple_id(name))
);

drop policy if exists "couple_media_delete_member" on storage.objects;
create policy "couple_media_delete_member"
on storage.objects
for delete
using (
  bucket_id = 'couple-media'
  and public.is_couple_member(public.storage_object_couple_id(name))
);

revoke all on function public.create_couple_space(text, text, date, date) from public;
grant execute on function public.create_couple_space(text, text, date, date) to authenticated;

revoke all on function public.join_couple_space_by_code(text, text, date) from public;
grant execute on function public.join_couple_space_by_code(text, text, date) to authenticated;
