-- ============================================================
-- Login (sign up) + visitor counter  (safe to re-run)
-- Run in Supabase > SQL Editor
-- ============================================================

-- admin helper (already created before, re-created for safety)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
grant execute on function public.is_admin() to anon, authenticated;

-- 1) Profiles: one row per registered user (username)
create table if not exists public.profiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  username   text unique,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
grant select on public.profiles to authenticated;

-- 2) Create the profile automatically when someone signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (user_id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email,'@',1)))
  on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- existing accounts (like your admin) get a profile too
insert into public.profiles (user_id, username)
select id, coalesce(raw_user_meta_data->>'username', split_part(email,'@',1))
from auth.users
on conflict do nothing;

-- 3) Visits
create table if not exists public.visits (
  id         bigint generated always as identity primary key,
  user_id    uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
alter table public.visits enable row level security;
drop policy if exists visits_insert on public.visits;
drop policy if exists visits_admin_read on public.visits;
create policy visits_insert on public.visits
  for insert to authenticated with check (user_id = auth.uid());
create policy visits_admin_read on public.visits
  for select to authenticated using (public.is_admin());
grant insert on public.visits to authenticated;
grant select on public.visits to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 4) Public counter numbers (shown in the site footer)
create or replace function public.visit_stats()
returns json language sql stable security definer set search_path = public
as $$
  select json_build_object(
    'total',  (select count(*) from public.visits),
    'unique', (select count(distinct user_id) from public.visits),
    'today',  (select count(*) from public.visits where created_at >= date_trunc('day', now())),
    'users',  (select count(*) from public.profiles)
  )
$$;
grant execute on function public.visit_stats() to anon, authenticated;

-- 5) Admin: list of users with visit counts
create or replace function public.admin_users()
returns table (username text, created_at timestamptz, visits bigint, last_visit timestamptz)
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query
    select p.username, p.created_at, count(v.id), max(v.created_at)
    from public.profiles p
    left join public.visits v on v.user_id = p.user_id
    group by p.user_id, p.username, p.created_at
    order by p.created_at desc;
end $$;
grant execute on function public.admin_users() to authenticated;

notify pgrst, 'reload schema';

-- ------------------------------------------------------------
-- OPTIONAL (stronger lock): only logged-in users can read notes data.
-- Uncomment and run ONLY if you want the data itself locked, not just the pages.
-- (The site name/logo in 'settings' stays public so the login page can show it.)
--
-- do $$ declare t text; begin
--   foreach t in array array['folders','notes','notices','blocks'] loop
--     execute format('drop policy if exists %I on public.%I', t||'_public_read', t);
--     execute format('create policy %I on public.%I for select to authenticated using (true)', t||'_auth_read', t);
--   end loop; end $$;
