-- Run this ONCE in Supabase > SQL Editor
create table if not exists public.blocks (
  id         bigint generated always as identity primary key,
  page       text not null default 'home',      -- 'home' or 'about'
  size       text not null default 'm',         -- 's' = 1/3 width, 'm' = 1/2 width, 'l' = full width
  title      text default '',
  title_si   text default '',
  body       text default '',
  body_si    text default '',
  image_url  text,
  image_path text,
  sort_order int  not null default 0,
  created_at timestamptz default now()
);

alter table public.blocks enable row level security;

drop policy if exists "blocks public read"  on public.blocks;
drop policy if exists "blocks admin write"  on public.blocks;

create policy "blocks public read" on public.blocks
  for select using (true);

create policy "blocks admin write" on public.blocks
  for all
  using      (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));
