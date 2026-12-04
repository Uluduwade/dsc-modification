-- Run this once in Supabase: SQL Editor > New query > paste > Run

create table if not exists products (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null default 'Other',
  price numeric not null default 0,
  description text default '',
  image_url text default '',
  in_stock boolean not null default true,
  created_at timestamptz default now()
);
create table if not exists owners (user_id uuid primary key references auth.users on delete cascade);
create table if not exists categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  note text default '',
  created_at timestamptz default now()
);
insert into categories (name, note) values
  ('Exhausts', 'Slip-ons and full systems'),
  ('Brakes', 'Discs, calipers and pads'),
  ('Suspension', 'Shocks and fork upgrades'),
  ('Grips & Controls', 'Grips, levers and bar ends'),
  ('Other', 'Everything else for your build')
on conflict (name) do nothing;

alter table products enable row level security;
alter table owners enable row level security;
alter table categories enable row level security;

create or replace function public.is_owner() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from owners where user_id = auth.uid()) $$;

-- Everyone can view products. Only the owner can change them.
create policy "anyone reads products" on products for select using (true);
create policy "owner inserts products" on products for insert with check (public.is_owner());
create policy "owner updates products" on products for update using (public.is_owner());
create policy "owner deletes products" on products for delete using (public.is_owner());
create policy "owner reads own row" on owners for select using (user_id = auth.uid());
create policy "anyone reads categories" on categories for select using (true);
create policy "owner inserts categories" on categories for insert with check (public.is_owner());
create policy "owner updates categories" on categories for update using (public.is_owner());
create policy "owner deletes categories" on categories for delete using (public.is_owner());

-- The first account created becomes the owner. Nobody who signs up later gets access.
create or replace function public.claim_first_owner() returns trigger
language plpgsql security definer set search_path = public as
$$ begin
  if not exists (select 1 from owners) then insert into owners (user_id) values (new.id); end if;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.claim_first_owner();

-- Product photo storage
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
  on conflict (id) do nothing;
create policy "anyone views images" on storage.objects for select using (bucket_id = 'product-images');
create policy "owner uploads images" on storage.objects for insert with check (bucket_id = 'product-images' and public.is_owner());
create policy "owner updates images" on storage.objects for update using (bucket_id = 'product-images' and public.is_owner());
create policy "owner deletes images" on storage.objects for delete using (bucket_id = 'product-images' and public.is_owner());
