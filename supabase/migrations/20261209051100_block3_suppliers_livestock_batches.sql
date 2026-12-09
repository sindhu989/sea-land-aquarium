-- Block 3: Suppliers and livestock batches

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text,
  payment_terms text,
  lead_time_days int
);

create type public.batch_status as enum (
  'received',
  'quarantine',
  'treatment',
  'healthy',
  'sold_out'
);

create table public.livestock_batches (
  id uuid primary key default gen_random_uuid(),
  species_id uuid not null references public.species(id),
  variant_id uuid references public.variants(id),
  supplier_id uuid references public.suppliers(id),
  arrival_date date not null default current_date,
  arrival_notes text,
  qty_received int not null check (qty_received > 0),
  qty_dead int not null default 0,
  qty_sold int not null default 0,
  qty_reserved int not null default 0,
  quarantine_start date,
  quarantine_end date,
  location_label text,
  size_grades text[],
  status public.batch_status not null default 'received',
  approved_to_sell boolean not null default false,
  approved_by uuid,
  approved_at timestamptz,
  check (qty_dead + qty_sold + qty_reserved <= qty_received)
);

create index idx_livestock_batches_species_id on public.livestock_batches (species_id);
create index idx_livestock_batches_variant_id on public.livestock_batches (variant_id);
create index idx_livestock_batches_supplier_id on public.livestock_batches (supplier_id);

-- No batch for a Prohibited species
create function public.block_prohibited_batch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if exists (
    select 1 from public.species where id = new.species_id and legal = 'prohibited'
  ) then
    raise exception 'Prohibited species cannot have a batch';
  end if;
  if tg_op = 'INSERT' then
    new.approved_to_sell := false;
  end if;
  return new;
end
$$;

create trigger trg_batch_legal
  before insert or update on public.livestock_batches
  for each row execute function public.block_prohibited_batch();

-- Approval only after quarantine, only by livestock manager
create function public.check_batch_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.approved_to_sell and not old.approved_to_sell then
    if new.quarantine_end is null or new.quarantine_end > current_date then
      raise exception 'Quarantine is not complete';
    end if;
    if not (public.has_role('livestock_manager') or public.has_role('super_admin')) then
      raise exception 'Only the livestock manager can approve';
    end if;
    new.approved_by := (select auth.uid());
    new.approved_at := now();
    new.status := 'healthy';
  end if;
  return new;
end
$$;

create trigger trg_batch_approval
  before update on public.livestock_batches
  for each row execute function public.check_batch_approval();

create trigger trg_audit_batches
  after insert or update or delete on public.livestock_batches
  for each row execute function public.log_change();

create table public.batch_daily_checks (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.livestock_batches(id) on delete cascade,
  check_date date not null default current_date,
  health_note text,
  fed boolean default false,
  medicine text,
  checked_by uuid default auth.uid(),
  unique (batch_id, check_date)
);

create table public.batch_deaths (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.livestock_batches(id) on delete cascade,
  qty int not null check (qty > 0),
  reason text not null,
  death_date date not null default current_date,
  recorded_by uuid default auth.uid()
);

create index idx_batch_deaths_batch_id on public.batch_deaths (batch_id);

-- A death entry reduces stock automatically
create function public.apply_death()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.livestock_batches
  set qty_dead = qty_dead + new.qty,
      status = case
        when qty_dead + new.qty + qty_sold >= qty_received then 'sold_out'
        else status
      end
  where id = new.batch_id;
  return new;
end
$$;

create trigger trg_death
  after insert on public.batch_deaths
  for each row execute function public.apply_death();

-- What the website may show: approved batches only
create view public.livestock_available
with (security_invoker = false) as
select
  id as batch_id,
  species_id,
  variant_id,
  qty_received - qty_dead - qty_sold - qty_reserved as available
from public.livestock_batches
where approved_to_sell and status = 'healthy';

alter table public.suppliers enable row level security;
alter table public.livestock_batches enable row level security;
alter table public.batch_daily_checks enable row level security;
alter table public.batch_deaths enable row level security;

create policy "staff read suppliers" on public.suppliers
  for select to authenticated using (public.is_staff());

create policy "inventory writes suppliers" on public.suppliers
  for all to authenticated
  using (public.has_role('inventory_staff') or public.has_role('manager') or public.has_role('super_admin'))
  with check (public.has_role('inventory_staff') or public.has_role('manager') or public.has_role('super_admin'));

create policy "staff read batches" on public.livestock_batches
  for select to authenticated using (public.is_staff());

create policy "livestock staff write batches" on public.livestock_batches
  for all to authenticated
  using (public.has_role('livestock_manager') or public.has_role('inventory_staff') or public.has_role('super_admin'))
  with check (public.has_role('livestock_manager') or public.has_role('inventory_staff') or public.has_role('super_admin'));

create policy "staff read checks" on public.batch_daily_checks
  for select to authenticated using (public.is_staff());

create policy "staff write checks" on public.batch_daily_checks
  for insert to authenticated with check (public.is_staff());

create policy "staff read deaths" on public.batch_deaths
  for select to authenticated using (public.is_staff());

create policy "staff write deaths" on public.batch_deaths
  for insert to authenticated with check (public.is_staff());

grant select on public.livestock_available to anon, authenticated;
