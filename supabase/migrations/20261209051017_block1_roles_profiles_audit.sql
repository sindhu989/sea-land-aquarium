-- Block 1: Roles, profiles and audit log

create type public.app_role as enum (
  'customer',
  'packer',
  'inventory_staff',
  'support_agent',
  'product_manager',
  'livestock_manager',
  'manager',
  'super_admin'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  language text not null default 'en' check (language in ('en', 'te')),
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  primary key (user_id, role)
);

create or replace function public.has_role(r public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = r
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role <> 'customer'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, phone)
  values (new.id, new.phone)
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id, role) do nothing;

  return new;
end
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

create policy "own profile" on public.profiles
  for all
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "staff read profiles" on public.profiles
  for select
  to authenticated
  using (public.is_staff());

create policy "read own roles" on public.user_roles
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "super admin manages roles" on public.user_roles
  for all
  to authenticated
  using (public.has_role('super_admin'))
  with check (public.has_role('super_admin'));

-- AUDIT LOG
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid,
  table_name text not null,
  row_id text,
  action text not null,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_log enable row level security;

create policy "manager reads audit" on public.audit_log
  for select
  to authenticated
  using (public.has_role('manager') or public.has_role('super_admin'));

create or replace function public.log_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_log (actor, table_name, row_id, action, old_data, new_data)
  values (
    (select auth.uid()),
    tg_table_name,
    coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id'),
    tg_op,
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end
  );
  return coalesce(new, old);
end
$$;

create trigger trg_audit_user_roles
  after insert or update or delete on public.user_roles
  for each row execute function public.log_change();
