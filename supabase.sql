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
alter table products add column if not exists image_urls text[] not null default '{}';
create table if not exists owners (user_id uuid primary key references auth.users on delete cascade);
create table if not exists login_attempts (
  email text primary key,
  failed_attempts integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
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
alter table login_attempts enable row level security;
alter table categories enable row level security;

create or replace function public.is_owner() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from owners where user_id = auth.uid()) $$;

-- Everyone can view products. Only the owner can change them.
drop policy if exists "anyone reads products" on products;
drop policy if exists "owner inserts products" on products;
drop policy if exists "owner updates products" on products;
drop policy if exists "owner deletes products" on products;
drop policy if exists "owner reads own row" on owners;
drop policy if exists "anyone reads categories" on categories;
drop policy if exists "owner inserts categories" on categories;
drop policy if exists "owner updates categories" on categories;
drop policy if exists "owner deletes categories" on categories;
drop policy if exists "anyone views images" on storage.objects;
drop policy if exists "owner uploads images" on storage.objects;
drop policy if exists "owner updates images" on storage.objects;
drop policy if exists "owner deletes images" on storage.objects;
create policy "anyone reads products" on products for select using (true);
create policy "owner inserts products" on products for insert with check (public.is_owner());
create policy "owner updates products" on products for update using (public.is_owner());
create policy "owner deletes products" on products for delete using (public.is_owner());
create policy "owner reads own row" on owners for select using (user_id = auth.uid());
create policy "anyone reads categories" on categories for select using (true);
create policy "owner inserts categories" on categories for insert with check (public.is_owner());
create policy "owner updates categories" on categories for update using (public.is_owner());
create policy "owner deletes categories" on categories for delete using (public.is_owner());

-- Server-side login lockout. The client cannot clear this before authentication.
create or replace function public.check_login_allowed(p_email text)
returns jsonb language plpgsql security definer set search_path = public as
$$
declare attempt record;
begin
  select * into attempt from login_attempts where email = lower(trim(p_email));
  if attempt.locked_until is not null and attempt.locked_until > now() then
    return jsonb_build_object('allowed', false, 'locked_until', attempt.locked_until);
  end if;
  return jsonb_build_object('allowed', true);
end
$$;

create or replace function public.record_login_failure(p_email text)
returns jsonb language plpgsql security definer set search_path = public as
$$
declare attempt record;
declare next_failures integer;
declare next_lock timestamptz;
begin
  insert into login_attempts (email, failed_attempts, updated_at)
    values (lower(trim(p_email)), 1, now())
    on conflict (email) do update set failed_attempts = login_attempts.failed_attempts + 1,
      updated_at = now(), locked_until = null;
  select * into attempt from login_attempts where email = lower(trim(p_email));
  next_failures := attempt.failed_attempts;
  if next_failures > 6 then
    next_lock := now() + interval '15 minutes';
    update login_attempts set locked_until = next_lock where email = lower(trim(p_email));
  end if;
  return jsonb_build_object('failed_attempts', next_failures, 'locked_until', next_lock);
end
$$;

create or replace function public.clear_login_failures()
returns void language plpgsql security definer set search_path = public as
$$ begin
  delete from login_attempts where email = lower(trim(auth.jwt() ->> 'email'));
end $$;
revoke all on table login_attempts from anon, authenticated;
grant execute on function public.check_login_allowed(text) to anon, authenticated;
grant execute on function public.record_login_failure(text) to anon, authenticated;
grant execute on function public.clear_login_failures() to authenticated;

-- Owner-only account management. auth.users is never exposed directly to clients.
create or replace function public.list_accounts_for_owner()
returns table (user_id uuid, email text, is_owner boolean)
language sql security definer stable set search_path = public, auth as
$$
  select u.id, u.email, exists (select 1 from public.owners o where o.user_id = u.id)
  from auth.users u
  where public.is_owner()
  order by u.created_at;
$$;

create or replace function public.promote_account_to_owner(p_user_id uuid)
returns void language plpgsql security definer set search_path = public as
$$ begin
  if not public.is_owner() then raise exception 'Only an owner can promote accounts.'; end if;
  if not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'That account does not exist.';
  end if;
  insert into public.owners (user_id) values (p_user_id) on conflict (user_id) do nothing;
end $$;

grant execute on function public.list_accounts_for_owner() to authenticated;
grant execute on function public.promote_account_to_owner(uuid) to authenticated;

-- Limit account creation before the auth row is inserted.
create or replace function public.enforce_account_limit() returns trigger
language plpgsql security definer set search_path = public as
$$ begin
  perform pg_advisory_xact_lock(74120520);
  if (select count(*) from auth.users) >= 20 then
    raise exception 'The maximum of 20 accounts has been reached.' using errcode = 'check_violation';
  end if;
  return new;
end $$;

create or replace function public.claim_first_owner() returns trigger
language plpgsql security definer set search_path = public as
$$ begin
  if not exists (select 1 from owners) then insert into owners (user_id) values (new.id); end if;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists before_auth_user_created_limit on auth.users;
drop trigger if exists after_auth_user_created_owner on auth.users;
create trigger before_auth_user_created_limit before insert on auth.users
  for each row execute function public.enforce_account_limit();
create trigger after_auth_user_created_owner after insert on auth.users
  for each row execute function public.claim_first_owner();

-- Product photo storage
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
  on conflict (id) do nothing;
create policy "anyone views images" on storage.objects for select using (bucket_id = 'product-images');
create policy "owner uploads images" on storage.objects for insert with check (bucket_id = 'product-images' and public.is_owner());
create policy "owner updates images" on storage.objects for update using (bucket_id = 'product-images' and public.is_owner());
create policy "owner deletes images" on storage.objects for delete using (bucket_id = 'product-images' and public.is_owner());
