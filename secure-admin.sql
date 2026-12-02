-- ============================================================
-- MAXIMUM ADMIN SECURITY  (safe to re-run)
-- ORDER: 1) deploy the new app.js  2) log in as admin and finish the
--        authenticator (2-step) setup  3) THEN run this SQL.
-- ============================================================

-- 0) Admin = row in admins  AND  logged in with the 2-step code (aal2)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- 1) Remove EVERY old policy on our tables (old schema.sql may have left loose ones)
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public'
             and tablename in ('settings','folders','notes','notices','blocks','messages','admins','profiles','visits')
  loop execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename); end loop;
  for r in select policyname from pg_policies
           where schemaname = 'storage' and tablename = 'objects'
             and (coalesce(qual,'') || coalesce(with_check,'')) ilike '%notes%'
  loop execute format('drop policy if exists %I on storage.objects', r.policyname); end loop;
end $$;

-- 2) Take away all default rights, then give back only what is needed
revoke all on public.settings, public.folders, public.notes, public.notices, public.blocks,
              public.messages, public.admins, public.profiles, public.visits
  from anon, authenticated;

alter table public.settings enable row level security;
alter table public.folders  enable row level security;
alter table public.notes    enable row level security;
alter table public.notices  enable row level security;
alter table public.blocks   enable row level security;
alter table public.messages enable row level security;
alter table public.admins   enable row level security;
alter table public.profiles enable row level security;
alter table public.visits   enable row level security;

-- settings (site name, logo, texts): public read (login page needs them), admin write
grant select on public.settings to anon, authenticated;
grant insert, update, delete on public.settings to authenticated;
create policy settings_read  on public.settings for select using (true);
create policy settings_admin on public.settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- notes content: only logged-in members can read, only the admin can change
do $$ declare t text; begin
  foreach t in array array['folders','notes','notices','blocks'] loop
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (true)', t||'_read', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t||'_admin', t);
  end loop;
end $$;

-- contact messages: anyone can send (length limited), only admin can read / delete
grant insert on public.messages to anon, authenticated;
grant select, delete on public.messages to authenticated;
create policy messages_send on public.messages for insert to anon, authenticated
  with check (char_length(name) <= 100 and char_length(email) <= 150 and char_length(message) <= 2000);
create policy messages_read on public.messages for select to authenticated using (public.is_admin());
create policy messages_del  on public.messages for delete to authenticated using (public.is_admin());

-- admins table: a user can only see their own row. NOBODY can write to it from the website.
grant select on public.admins to authenticated;
create policy admins_self on public.admins for select to authenticated using (user_id = auth.uid());

-- profiles / visits
grant select on public.profiles to authenticated;
create policy profiles_read on public.profiles for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
grant insert, select on public.visits to authenticated;
create policy visits_insert on public.visits for insert to authenticated with check (user_id = auth.uid());
create policy visits_read   on public.visits for select to authenticated using (public.is_admin());

-- 3) Files bucket: public can read files by link, ONLY the (2-step) admin can add / change / delete
update storage.buckets set file_size_limit = 20971520 where id = 'notes';
create policy "notes read"   on storage.objects for select using (bucket_id = 'notes');
create policy "notes insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'notes' and public.is_admin());
create policy "notes update" on storage.objects for update to authenticated
  using (bucket_id = 'notes' and public.is_admin());
create policy "notes delete" on storage.objects for delete to authenticated
  using (bucket_id = 'notes' and public.is_admin());

-- 4) Server-side sign-up rule: only accounts in the COL/ME/YYYY/F/NNN format can be created,
--    even if someone calls the API directly. Other emails (a new admin) must be allowed first.
create table if not exists public.allowed_signups (email text primary key);
alter table public.allowed_signups enable row level security;      -- no policies = website cannot touch it
revoke all on public.allowed_signups from anon, authenticated;

create or replace function public.enforce_signup_rules()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if lower(new.email) ~ '^col\.me\.[0-9]{4}\.[a-z]\.[0-9]{3}@users\.hnde\.lk$' then return new; end if;
  if exists (select 1 from public.allowed_signups where lower(email) = lower(new.email)) then return new; end if;
  raise exception 'Sign up not allowed';
end $$;

drop trigger if exists enforce_signup_rules on auth.users;
create trigger enforce_signup_rules before insert on auth.users
  for each row execute function public.enforce_signup_rules();

-- To create ANOTHER admin account later, first run:
--   insert into public.allowed_signups (email) values ('new-admin@example.com');
--   (create the user in Authentication > Users, then add the row to public.admins)

notify pgrst, 'reload schema';

-- ------------------------------------------------------------
-- CHECK: this must list ONLY you. Remove anyone else with
--   delete from public.admins where user_id = '<that id>';
-- select a.user_id, u.email from public.admins a join auth.users u on u.id = a.user_id;
--
-- EMERGENCY (if you ever get locked out): temporarily run
--   create or replace function public.is_admin() returns boolean language sql stable
--   security definer set search_path = public
--   as $f$ select exists (select 1 from public.admins where user_id = auth.uid()) $f$;
-- ------------------------------------------------------------
