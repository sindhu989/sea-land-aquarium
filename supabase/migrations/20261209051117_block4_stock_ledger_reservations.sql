-- Block 4: Stock, ledger and reservations

create table public.stock_levels (
  variant_id uuid not null references public.variants(id),
  location text not null default 'shop',
  qty int not null default 0 check (qty >= 0),
  reserved int not null default 0 check (reserved >= 0),
  primary key (variant_id, location),
  check (reserved <= qty)
);

create type public.movement_reason as enum (
  'purchase',
  'sale',
  'adjustment',
  'damage',
  'wastage',
  'return',
  'opening_balance'
);

create table public.stock_movements (
  id bigint generated always as identity primary key,
  variant_id uuid not null references public.variants(id),
  location text not null default 'shop',
  delta int not null,
  reason public.movement_reason not null,
  ref_type text,
  ref_id uuid,
  unit_cost_paise bigint,
  note text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

create index idx_stock_movements_variant_id on public.stock_movements (variant_id);

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid references public.variants(id),
  batch_id uuid references public.livestock_batches(id),
  location text not null default 'shop',
  qty int not null check (qty > 0),
  user_id uuid,
  order_id uuid,
  expires_at timestamptz not null default now() + interval '15 minutes',
  status text not null default 'held' check (status in ('held', 'converted', 'released'))
);

create index idx_reservations_held_expires on public.reservations (expires_at) where status = 'held';
create index idx_reservations_variant_id on public.reservations (variant_id);
create index idx_reservations_batch_id on public.reservations (batch_id);

create trigger trg_audit_stock_movements
  after insert on public.stock_movements
  for each row execute function public.log_change();

-- Change stock and write the ledger in one step (server use only)
create function public.apply_stock_movement(
  p_variant uuid,
  p_loc text,
  p_delta int,
  p_reason public.movement_reason,
  p_note text default null,
  p_cost bigint default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.stock_levels (variant_id, location, qty)
  values (p_variant, p_loc, 0)
  on conflict do nothing;

  update public.stock_levels
  set qty = qty + p_delta
  where variant_id = p_variant and location = p_loc;

  insert into public.stock_movements (variant_id, location, delta, reason, note, unit_cost_paise)
  values (p_variant, p_loc, p_delta, p_reason, p_note, p_cost);
end
$$;

-- Hold stock for 15 minutes with a row lock (no overselling)
create function public.reserve_stock(
  p_variant uuid,
  p_qty int,
  p_user uuid,
  p_loc text default 'shop'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_free int;
  v_id uuid;
begin
  select qty - reserved into v_free
  from public.stock_levels
  where variant_id = p_variant and location = p_loc
  for update;

  if v_free is null or v_free < p_qty then
    raise exception 'Not enough stock';
  end if;

  update public.stock_levels
  set reserved = reserved + p_qty
  where variant_id = p_variant and location = p_loc;

  insert into public.reservations (variant_id, location, qty, user_id)
  values (p_variant, p_loc, p_qty, p_user)
  returning id into v_id;

  return v_id;
end
$$;

-- Same idea for a livestock batch
create function public.reserve_batch(
  p_batch uuid,
  p_qty int,
  p_user uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_free int;
  v_id uuid;
begin
  select qty_received - qty_dead - qty_sold - qty_reserved into v_free
  from public.livestock_batches
  where id = p_batch and approved_to_sell and status = 'healthy'
  for update;

  if v_free is null or v_free < p_qty then
    raise exception 'Not enough livestock';
  end if;

  update public.livestock_batches
  set qty_reserved = qty_reserved + p_qty
  where id = p_batch;

  insert into public.reservations (batch_id, qty, user_id)
  values (p_batch, p_qty, p_user)
  returning id into v_id;

  return v_id;
end
$$;

-- Release holds that ran out of time (payment failed or abandoned)
create function public.release_expired_reservations()
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
  n int := 0;
begin
  for r in
    select * from public.reservations
    where status = 'held' and expires_at < now()
    for update skip locked
  loop
    if r.variant_id is not null then
      update public.stock_levels
      set reserved = reserved - r.qty
      where variant_id = r.variant_id and location = r.location;
    else
      update public.livestock_batches
      set qty_reserved = qty_reserved - r.qty
      where id = r.batch_id;
    end if;

    update public.reservations set status = 'released' where id = r.id;
    n := n + 1;
  end loop;
  return n;
end
$$;

-- These run on the server only, so close them to the public
revoke execute on function
  public.apply_stock_movement,
  public.reserve_stock,
  public.reserve_batch,
  public.release_expired_reservations
from public, anon, authenticated;

alter table public.stock_levels enable row level security;
alter table public.stock_movements enable row level security;
alter table public.reservations enable row level security;

create policy "staff read stock" on public.stock_levels
  for select to authenticated using (public.is_staff());

create policy "staff read movements" on public.stock_movements
  for select to authenticated using (public.is_staff());
