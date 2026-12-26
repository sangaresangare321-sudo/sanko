create table public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 5 and 100),
  description text not null check (char_length(btrim(description)) between 10 and 2000),
  price_xof bigint not null check (price_xof between 0 and 1000000000000),
  category text not null check (category in ('electronique','mode','maison','vehicules','immobilier','services','loisirs','autres')),
  city text not null check (char_length(btrim(city)) between 2 and 80),
  status text not null default 'active' check (status in ('active','paused','sold')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index marketplace_listings_active_created_idx
  on public.marketplace_listings (created_at desc)
  where status = 'active';
create index marketplace_listings_seller_idx
  on public.marketplace_listings (seller_id, created_at desc);

alter table public.marketplace_listings enable row level security;
revoke all on table public.marketplace_listings from anon, authenticated;
grant select on table public.marketplace_listings to anon, authenticated;
grant insert, update, delete on table public.marketplace_listings to authenticated;

create policy marketplace_listings_read_active_or_own
  on public.marketplace_listings for select
  to anon, authenticated
  using (status = 'active' or seller_id = (select auth.uid()));

create policy marketplace_listings_insert_own
  on public.marketplace_listings for insert
  to authenticated
  with check (seller_id = (select auth.uid()) and status = 'active');

create policy marketplace_listings_update_own
  on public.marketplace_listings for update
  to authenticated
  using (seller_id = (select auth.uid()))
  with check (seller_id = (select auth.uid()));

create policy marketplace_listings_delete_own
  on public.marketplace_listings for delete
  to authenticated
  using (seller_id = (select auth.uid()));

create policy marketplace_listings_mfa_guard
  on public.marketplace_listings as restrictive
  for all to authenticated
  using (private.has_required_aal())
  with check (private.has_required_aal());

create policy marketplace_listings_active_seller_insert_guard
  on public.marketplace_listings as restrictive
  for insert to authenticated
  with check (private.is_active_user((select auth.uid())));

create policy marketplace_listings_active_seller_update_guard
  on public.marketplace_listings as restrictive
  for update to authenticated
  using (private.is_active_user((select auth.uid())))
  with check (private.is_active_user((select auth.uid())));

create policy marketplace_listings_active_seller_delete_guard
  on public.marketplace_listings as restrictive
  for delete to authenticated
  using (private.is_active_user((select auth.uid())));
