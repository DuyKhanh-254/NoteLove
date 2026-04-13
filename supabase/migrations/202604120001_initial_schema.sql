create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  relationship_start_date date not null,
  wall_cover_path text,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.couple_members (
  couple_id uuid not null references public.couples (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null,
  birth_date date,
  role text not null check (role in ('self', 'partner')),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (couple_id, user_id)
);

create table if not exists public.board_items (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  created_by uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('sticky', 'letter', 'diary', 'photo')),
  title text,
  body text,
  image_path text,
  date_label text,
  position_x numeric(6,5) not null check (position_x >= 0 and position_x <= 1),
  position_y numeric(6,5) not null check (position_y >= 0 and position_y <= 1),
  width_ratio numeric(6,5) not null check (width_ratio > 0 and width_ratio <= 1),
  height_ratio numeric(6,5) not null check (height_ratio > 0 and height_ratio <= 1),
  rotation_deg numeric(5,2) not null default 0,
  string_index smallint not null default 0 check (string_index between 0 and 2),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.holiday_presets (
  slug text primary key,
  country_code text not null,
  name text not null,
  month smallint not null check (month between 1 and 12),
  day smallint not null check (day between 1 and 31),
  category text not null check (category in ('public', 'cultural', 'romantic')),
  sort_order smallint not null default 0
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.is_couple_member(target_couple_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.couple_members as members
    where members.couple_id = target_couple_id
      and members.user_id = auth.uid()
  );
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

drop trigger if exists board_items_set_updated_at on public.board_items;
create trigger board_items_set_updated_at
before update on public.board_items
for each row
execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.couple_members enable row level security;
alter table public.board_items enable row level security;
alter table public.holiday_presets enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
with check (auth.uid() = id);

drop policy if exists "couples_select_member" on public.couples;
create policy "couples_select_member"
on public.couples
for select
using (public.is_couple_member(id) or created_by = auth.uid());

drop policy if exists "couples_insert_owner" on public.couples;
create policy "couples_insert_owner"
on public.couples
for insert
with check (created_by = auth.uid());

drop policy if exists "couples_update_member" on public.couples;
create policy "couples_update_member"
on public.couples
for update
using (public.is_couple_member(id) or created_by = auth.uid())
with check (public.is_couple_member(id) or created_by = auth.uid());

drop policy if exists "couple_members_select_member" on public.couple_members;
create policy "couple_members_select_member"
on public.couple_members
for select
using (public.is_couple_member(couple_id) or user_id = auth.uid());

drop policy if exists "couple_members_insert_self_or_owner" on public.couple_members;
create policy "couple_members_insert_self_or_owner"
on public.couple_members
for insert
with check (user_id = auth.uid() or exists (
  select 1
  from public.couples
  where couples.id = couple_id
    and couples.created_by = auth.uid()
));

drop policy if exists "board_items_select_member" on public.board_items;
create policy "board_items_select_member"
on public.board_items
for select
using (public.is_couple_member(couple_id));

drop policy if exists "board_items_insert_member" on public.board_items;
create policy "board_items_insert_member"
on public.board_items
for insert
with check (public.is_couple_member(couple_id) and created_by = auth.uid());

drop policy if exists "board_items_update_member" on public.board_items;
create policy "board_items_update_member"
on public.board_items
for update
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "board_items_delete_member" on public.board_items;
create policy "board_items_delete_member"
on public.board_items
for delete
using (public.is_couple_member(couple_id));

drop policy if exists "holiday_presets_public_read" on public.holiday_presets;
create policy "holiday_presets_public_read"
on public.holiday_presets
for select
using (true);

