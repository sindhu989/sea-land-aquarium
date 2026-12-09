-- Block 2: Catalogue (categories, brands, species, products, variants)

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_te text,
  slug text unique not null,
  parent_id uuid references public.categories(id),
  sort_order int default 0,
  is_active boolean default true
);

create index idx_categories_parent_id on public.categories (parent_id);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  logo_url text
);

create type public.legal_status as enum ('allowed', 'restricted', 'prohibited');

create table public.species (
  id uuid primary key default gen_random_uuid(),
  common_name_en text not null,
  common_name_te text,
  scientific_name text,
  family text,
  water_type text check (water_type in ('fresh', 'marine', 'brackish')),
  origin text check (origin in ('captive_bred', 'wild_caught')),
  min_tank_litres int,
  temp_min_c numeric,
  temp_max_c numeric,
  ph_min numeric,
  ph_max numeric,
  hardness text,
  diet text,
  lifespan_years numeric,
  temperament text,
  care_level text,
  group_size text,
  reef_safe boolean,
  adult_size_cm numeric,
  legal public.legal_status not null default 'restricted'
);

create table public.species_compatibility (
  species_a uuid references public.species(id) on delete cascade,
  species_b uuid references public.species(id) on delete cascade,
  level text not null check (level in ('compatible', 'caution', 'incompatible')),
  reason text,
  primary key (species_a, species_b),
  check (species_a < species_b)
);

create index idx_species_compatibility_b on public.species_compatibility (species_b);

create type public.product_status as enum ('draft', 'pending_review', 'active', 'suppressed');

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id),
  brand_id uuid references public.brands(id),
  species_id uuid references public.species(id),
  name_en text not null,
  name_te text,
  short_desc_en text,
  short_desc_te text,
  long_desc_en text,
  long_desc_te text,
  is_live_animal boolean default false,
  is_perishable boolean default false,
  warranty_months int,
  manual_url text,
  extra jsonb default '{}',
  seo_title text,
  seo_description text,
  slug text unique not null,
  status public.product_status not null default 'draft',
  created_at timestamptz not null default now()
);

create index idx_products_category_id on public.products (category_id);
create index idx_products_brand_id on public.products (brand_id);
create index idx_products_species_id on public.products (species_id);

create table public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text unique not null,
  label text,
  mrp_paise bigint not null check (mrp_paise >= 0),
  price_paise bigint not null check (price_paise >= 0),
  hsn_code text,
  gst_rate numeric(5, 2) not null default 18,
  track_stock boolean not null default true,
  min_stock int not null default 0,
  is_active boolean default true,
  check (price_paise <= mrp_paise)
);

create index idx_variants_product_id on public.variants (product_id);

create table public.product_media (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  path text not null,
  kind text default 'image' check (kind in ('image', 'video')),
  sort_order int default 0
);

create index idx_product_media_product_id on public.product_media (product_id);

create table public.price_history (
  id bigint generated always as identity primary key,
  variant_id uuid references public.variants(id),
  old_price bigint,
  new_price bigint,
  changed_by uuid,
  changed_at timestamptz default now()
);

create index idx_price_history_variant_id on public.price_history (variant_id);

-- A Prohibited species can never be Active
create function public.block_prohibited()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status = 'active' and new.species_id is not null and exists (
    select 1 from public.species s where s.id = new.species_id and s.legal = 'prohibited'
  ) then
    raise exception 'Prohibited species cannot be made Active';
  end if;
  return new;
end
$$;

create trigger trg_block_prohibited
  before insert or update on public.products
  for each row execute function public.block_prohibited();

-- Every price change goes to price_history
create function public.log_price()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.price_paise <> old.price_paise then
    insert into public.price_history (variant_id, old_price, new_price, changed_by)
    values (old.id, old.price_paise, new.price_paise, (select auth.uid()));
  end if;
  return new;
end
$$;

create trigger trg_price_history
  before update on public.variants
  for each row execute function public.log_price();

create trigger trg_audit_variants
  after insert or update or delete on public.variants
  for each row execute function public.log_change();

-- Security: public can read Active items; product managers edit
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.species enable row level security;
alter table public.species_compatibility enable row level security;
alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.product_media enable row level security;
alter table public.price_history enable row level security;

create policy "read categories" on public.categories for select using (true);
create policy "read brands" on public.brands for select using (true);
create policy "read species" on public.species for select using (true);
create policy "read compat" on public.species_compatibility for select using (true);
create policy "read active products" on public.products
  for select using (status = 'active' or public.is_staff());
create policy "read variants" on public.variants
  for select using (
    public.is_staff() or exists (
      select 1 from public.products p where p.id = product_id and p.status = 'active'
    )
  );
create policy "read media" on public.product_media for select using (true);

create policy "pm write categories" on public.categories
  for all to authenticated
  using (public.has_role('product_manager') or public.has_role('super_admin'))
  with check (public.has_role('product_manager') or public.has_role('super_admin'));

create policy "pm write brands" on public.brands
  for all to authenticated
  using (public.has_role('product_manager') or public.has_role('super_admin'))
  with check (public.has_role('product_manager') or public.has_role('super_admin'));

create policy "pm write products" on public.products
  for all to authenticated
  using (public.has_role('product_manager') or public.has_role('super_admin'))
  with check (public.has_role('product_manager') or public.has_role('super_admin'));

create policy "pm write variants" on public.variants
  for all to authenticated
  using (public.has_role('product_manager') or public.has_role('super_admin'))
  with check (public.has_role('product_manager') or public.has_role('super_admin'));

create policy "pm write product_media" on public.product_media
  for all to authenticated
  using (public.has_role('product_manager') or public.has_role('super_admin'))
  with check (public.has_role('product_manager') or public.has_role('super_admin'));

create policy "livestock mgr writes species" on public.species
  for all to authenticated
  using (public.has_role('livestock_manager') or public.has_role('super_admin'))
  with check (public.has_role('livestock_manager') or public.has_role('super_admin'));

create policy "livestock mgr writes compat" on public.species_compatibility
  for all to authenticated
  using (public.has_role('livestock_manager') or public.has_role('super_admin'))
  with check (public.has_role('livestock_manager') or public.has_role('super_admin'));

create policy "manager reads price history" on public.price_history
  for select to authenticated
  using (public.has_role('manager') or public.has_role('super_admin'));
