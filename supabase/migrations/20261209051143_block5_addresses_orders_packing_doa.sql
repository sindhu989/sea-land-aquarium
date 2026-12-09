-- Block 5: Addresses, orders, packing, DOA claims

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text,
  phone text,
  line1 text not null,
  line2 text,
  city text,
  state text,
  pincode text not null,
  is_default boolean default false
);

create index idx_addresses_user_id on public.addresses (user_id);

create type public.order_status as enum (
  'placed',
  'confirmed',
  'in_packing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'doa_claimed',
  'returned'
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no bigint generated always as identity,
  user_id uuid not null references auth.users(id),
  address jsonb not null,
  status public.order_status not null default 'placed',
  subtotal_paise bigint not null,
  discount_paise bigint not null default 0,
  tax_paise bigint not null,
  extra_charges_paise bigint not null default 0,
  total_paise bigint not null,
  payment_method text,
  coupon_code text,
  note text,
  accepted_live_terms boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_orders_user_id on public.orders (user_id);
create index idx_orders_status on public.orders (status);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid references public.variants(id),
  batch_id uuid references public.livestock_batches(id),
  name_snapshot text not null,
  qty int not null check (qty > 0),
  unit_price_paise bigint not null,
  tax_paise bigint not null,
  reservation_id uuid references public.reservations(id)
);

create index idx_order_items_order_id on public.order_items (order_id);
create index idx_order_items_variant_id on public.order_items (variant_id);
create index idx_order_items_batch_id on public.order_items (batch_id);
create index idx_order_items_reservation_id on public.order_items (reservation_id);

create table public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid references public.orders(id) on delete cascade,
  from_status public.order_status,
  to_status public.order_status not null,
  changed_by uuid default auth.uid(),
  changed_at timestamptz not null default now()
);

create index idx_order_status_history_order_id on public.order_status_history (order_id);

create function public.log_order_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' or new.status <> old.status then
    insert into public.order_status_history (order_id, from_status, to_status)
    values (new.id, case when tg_op = 'UPDATE' then old.status end, new.status);
  end if;
  return new;
end
$$;

create trigger trg_order_status
  after insert or update on public.orders
  for each row execute function public.log_order_status();

create table public.packing_checklists (
  id uuid primary key default gen_random_uuid(),
  order_id uuid unique references public.orders(id) on delete cascade,
  checks jsonb not null default '{}',
  photo_path text,
  completed_by uuid,
  completed_at timestamptz
);

create table public.doa_claims (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null references public.order_items(id),
  user_id uuid not null references auth.users(id),
  media_paths text[] not null,
  status text not null default 'open' check (status in ('open', 'approved', 'rejected')),
  resolution text check (resolution in ('replacement', 'store_credit', 'refund')),
  decision_reason text,
  supplier_fault boolean default false,
  decided_by uuid,
  created_at timestamptz not null default now()
);

create index idx_doa_claims_order_item_id on public.doa_claims (order_item_id);
create index idx_doa_claims_user_id on public.doa_claims (user_id);

create table public.returns (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null references public.order_items(id),
  user_id uuid not null references auth.users(id),
  reason text not null,
  media_paths text[],
  status text not null default 'requested' check (status in ('requested', 'approved', 'rejected', 'received', 'refunded')),
  created_at timestamptz not null default now()
);

create index idx_returns_order_item_id on public.returns (order_item_id);
create index idx_returns_user_id on public.returns (user_id);

alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.packing_checklists enable row level security;
alter table public.doa_claims enable row level security;
alter table public.returns enable row level security;

create policy "own addresses" on public.addresses
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own orders" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_staff());

create policy "staff update orders" on public.orders
  for update to authenticated
  using (
    public.has_role('packer')
    or public.has_role('support_agent')
    or public.has_role('manager')
    or public.has_role('super_admin')
  )
  with check (
    public.has_role('packer')
    or public.has_role('support_agent')
    or public.has_role('manager')
    or public.has_role('super_admin')
  );

create policy "own order items" on public.order_items
  for select to authenticated
  using (
    public.is_staff()
    or exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

create policy "read history" on public.order_status_history
  for select to authenticated
  using (
    public.is_staff()
    or exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

create policy "packers work checklists" on public.packing_checklists
  for all to authenticated
  using (
    public.has_role('packer')
    or public.has_role('manager')
    or public.has_role('super_admin')
  )
  with check (
    public.has_role('packer')
    or public.has_role('manager')
    or public.has_role('super_admin')
  );

create policy "customer files claim" on public.doa_claims
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "read claims" on public.doa_claims
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_staff());

create policy "support decides claims" on public.doa_claims
  for update to authenticated
  using (
    public.has_role('support_agent')
    or public.has_role('manager')
    or public.has_role('super_admin')
  )
  with check (
    public.has_role('support_agent')
    or public.has_role('manager')
    or public.has_role('super_admin')
  );

create policy "customer files return" on public.returns
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "read returns" on public.returns
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_staff());

create policy "support decides returns" on public.returns
  for update to authenticated
  using (
    public.has_role('support_agent')
    or public.has_role('manager')
    or public.has_role('super_admin')
  )
  with check (
    public.has_role('support_agent')
    or public.has_role('manager')
    or public.has_role('super_admin')
  );
