-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles (extends Supabase auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  avatar_url text,
  location_country text,
  location_city text,
  is_public boolean default false,
  created_at timestamptz default now()
);

-- Trips
create table trips (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  destination text not null,
  destination_country text,
  start_date date not null,
  end_date date not null,
  type text not null check (type in ('individual', 'group')),
  is_public boolean default false,
  invite_code text unique default substr(md5(random()::text), 0, 9),
  owner_id uuid references profiles(id) on delete cascade not null,
  created_at timestamptz default now()
);

-- Trip members (for group trips)
create table trip_members (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  role text default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz default now(),
  unique(trip_id, user_id)
);

-- Packing items
create table packing_items (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  category text default 'general',
  quantity integer default 1,
  is_packed boolean default false,
  is_shared boolean default false,
  is_borrowed boolean default false,
  borrowed_from uuid references profiles(id),
  notes text,
  source text default 'manual' check (source in ('manual', 'image', 'recommendation', 'template')),
  created_at timestamptz default now()
);

-- Borrow requests
create table borrow_requests (
  id uuid primary key default uuid_generate_v4(),
  item_name text not null,
  requester_id uuid references profiles(id) on delete cascade not null,
  lender_id uuid references profiles(id),
  trip_id uuid references trips(id) on delete cascade,
  packing_item_id uuid references packing_items(id),
  status text default 'pending' check (status in ('pending', 'accepted', 'declined', 'returned')),
  message text,
  created_at timestamptz default now()
);

-- Lendable items (items a user is willing to lend)
create table lendable_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  category text default 'general',
  is_available boolean default true,
  notes text,
  created_at timestamptz default now()
);

-- Trip post-survey (for learning from past trips)
create table trip_surveys (
  id uuid primary key default uuid_generate_v4(),
  trip_id uuid references trips(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  items_used text[],
  items_unused text[],
  items_forgot text[],
  notes text,
  created_at timestamptz default now()
);

-- RLS Policies
alter table profiles enable row level security;
alter table trips enable row level security;
alter table trip_members enable row level security;
alter table packing_items enable row level security;
alter table borrow_requests enable row level security;
alter table lendable_items enable row level security;
alter table trip_surveys enable row level security;

-- Profiles: users can read public profiles, only edit their own
create policy "Public profiles are viewable by everyone" on profiles for select using (is_public = true or auth.uid() = id);
create policy "Users can insert their own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on profiles for update using (auth.uid() = id);

-- Trips: owners and members can see trips
create policy "Trip members can view trip" on trips for select using (
  is_public = true or
  owner_id = auth.uid() or
  exists (select 1 from trip_members where trip_id = trips.id and user_id = auth.uid())
);
create policy "Users can create trips" on trips for insert with check (owner_id = auth.uid());
create policy "Trip owners can update trips" on trips for update using (owner_id = auth.uid());
create policy "Trip owners can delete trips" on trips for delete using (owner_id = auth.uid());

-- Trip members
create policy "Members can view trip members" on trip_members for select using (
  exists (select 1 from trips where id = trip_id and (owner_id = auth.uid() or is_public = true)) or
  user_id = auth.uid() or
  exists (select 1 from trip_members tm where tm.trip_id = trip_members.trip_id and tm.user_id = auth.uid())
);
create policy "Users can join trips" on trip_members for insert with check (user_id = auth.uid());
create policy "Members can leave trips" on trip_members for delete using (user_id = auth.uid());

-- Packing items
create policy "Trip members can view items" on packing_items for select using (
  exists (
    select 1 from trips t
    left join trip_members tm on tm.trip_id = t.id
    where t.id = trip_id and (t.owner_id = auth.uid() or tm.user_id = auth.uid())
  )
);
create policy "Trip members can add items" on packing_items for insert with check (
  user_id = auth.uid() and
  exists (
    select 1 from trips t
    left join trip_members tm on tm.trip_id = t.id
    where t.id = trip_id and (t.owner_id = auth.uid() or tm.user_id = auth.uid())
  )
);
create policy "Users can update their own items" on packing_items for update using (user_id = auth.uid());
create policy "Users can delete their own items" on packing_items for delete using (user_id = auth.uid());

-- Borrow requests
create policy "Users can view their borrow requests" on borrow_requests for select using (requester_id = auth.uid() or lender_id = auth.uid());
create policy "Users can create borrow requests" on borrow_requests for insert with check (requester_id = auth.uid());
create policy "Lenders can update borrow requests" on borrow_requests for update using (lender_id = auth.uid() or requester_id = auth.uid());

-- Lendable items
create policy "Lendable items are public" on lendable_items for select using (true);
create policy "Users manage their lendable items" on lendable_items for all using (user_id = auth.uid());

-- Trip surveys
create policy "Users can manage their surveys" on trip_surveys for all using (user_id = auth.uid());

-- Function: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
