-- Block 7: Customer extras and store settings

create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My list'
);

create index idx_wishlists_user_id on public.wishlists (user_id);

create table public.wishlist_items (
  wishlist_id uuid references public.wishlists(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  primary key (wishlist_id, product_id)
);

create index idx_wishlist_items_product_id on public.wishlist_items (product_id);

create table public.my_aquariums (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text,
  litres int,
  water_type text,
  setup_date date,
  equipment jsonb default '[]',
  livestock jsonb default '[]'
);

create index idx_my_aquariums_user_id on public.my_aquariums (user_id);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  rating int not null check (rating between 1 and 5),
  body text,
  media_paths text[],
  verified_purchase boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'published', 'hidden')),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

create index idx_reviews_user_id on public.reviews (user_id);

create table public.coupons (
  code text primary key,
  kind text not null check (kind in ('percent', 'flat')),
  value int not null check (value > 0),
  min_order_paise bigint default 0,
  max_uses int,
  used int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean default true
);

create table public.store_settings (
  key text primary key,
  value jsonb not null
);

alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.my_aquariums enable row level security;
alter table public.reviews enable row level security;
alter table public.coupons enable row level security;
alter table public.store_settings enable row level security;

create policy "own wishlists" on public.wishlists
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own wishlist items" on public.wishlist_items
  for all to authenticated
  using (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id and w.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id and w.user_id = (select auth.uid())
    )
  );

create policy "own aquariums" on public.my_aquariums
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "read published reviews" on public.reviews
  for select
  using (
    status = 'published'
    or user_id = (select auth.uid())
    or public.is_staff()
  );

create policy "write own review" on public.reviews
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "staff manage coupons" on public.coupons
  for all to authenticated
  using (public.has_role('manager') or public.has_role('super_admin'))
  with check (public.has_role('manager') or public.has_role('super_admin'));

create policy "public read settings" on public.store_settings
  for select using (true);

create policy "super admin writes settings" on public.store_settings
  for all to authenticated
  using (public.has_role('super_admin'))
  with check (public.has_role('super_admin'));
