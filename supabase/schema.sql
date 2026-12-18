set role postgres;

create table if not exists public.portfolio_content (
  owner_id uuid primary key references auth.users (id) on delete cascade,
  content jsonb not null,
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

grant select on public.portfolio_content to anon, authenticated;
grant insert, update, delete on public.portfolio_content to authenticated;

drop policy if exists "Anyone can read published portfolio content" on public.portfolio_content;
drop policy if exists "Users can create their own portfolio content" on public.portfolio_content;
drop policy if exists "Users can update their own portfolio content" on public.portfolio_content;
drop policy if exists "Users can delete their own portfolio content" on public.portfolio_content;

create policy "Anyone can read published portfolio content"
  on public.portfolio_content
  for select
  to anon, authenticated
  using (is_published or (select auth.uid()) = owner_id);

create policy "Users can create their own portfolio content"
  on public.portfolio_content
  for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Users can update their own portfolio content"
  on public.portfolio_content
  for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Users can delete their own portfolio content"
  on public.portfolio_content
  for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

reset role;
