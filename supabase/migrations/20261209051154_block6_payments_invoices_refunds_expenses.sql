-- Block 6: Payments, invoices, refunds, expenses

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  amount_paise bigint not null,
  status text not null default 'created' check (status in ('created', 'captured', 'failed', 'refunded')),
  method text,
  error text,
  raw jsonb,
  created_at timestamptz not null default now()
);

create index idx_payments_order_id on public.payments (order_id);

create table public.invoice_counters (
  fy text primary key,
  last_no int not null default 0
);

create function public.next_invoice_no()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  y int;
  m int;
  v_fy text;
  v_n int;
begin
  y := extract(year from (now() at time zone 'Asia/Kolkata'))::int;
  m := extract(month from (now() at time zone 'Asia/Kolkata'))::int;
  if m < 4 then
    y := y - 1;
  end if;
  v_fy := y::text || '-' || lpad(((y + 1) % 100)::text, 2, '0');

  insert into public.invoice_counters (fy, last_no)
  values (v_fy, 1)
  on conflict (fy) do update set last_no = public.invoice_counters.last_no + 1
  returning last_no into v_n;

  return 'SLA/' || v_fy || '/' || lpad(v_n::text, 6, '0');
end
$$;

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_no text unique not null default public.next_invoice_no(),
  order_id uuid unique not null references public.orders(id),
  pdf_path text,
  created_at timestamptz not null default now()
);

create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  payment_id uuid references public.payments(id),
  amount_paise bigint not null check (amount_paise > 0),
  method text not null check (method in ('original', 'store_credit', 'wallet')),
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'processed', 'failed')),
  requested_by uuid default auth.uid(),
  approved_by uuid,
  created_at timestamptz not null default now()
);

create index idx_refunds_order_id on public.refunds (order_id);
create index idx_refunds_payment_id on public.refunds (payment_id);

create table public.credit_notes (
  id uuid primary key default gen_random_uuid(),
  credit_note_no text unique not null default replace(public.next_invoice_no(), 'SLA/', 'SLA-CN/'),
  refund_id uuid unique not null references public.refunds(id),
  pdf_path text,
  created_at timestamptz not null default now()
);

create table public.store_credit_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id),
  delta_paise bigint not null,
  reason text not null,
  ref_id uuid,
  created_at timestamptz not null default now()
);

create index idx_store_credit_ledger_user_id on public.store_credit_ledger (user_id);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  amount_paise bigint not null check (amount_paise > 0),
  spent_on date not null default current_date,
  note text,
  created_by uuid default auth.uid()
);

create table public.cod_collections (
  id uuid primary key default gen_random_uuid(),
  order_id uuid unique references public.orders(id),
  amount_paise bigint not null,
  collected_on date,
  deposited_on date,
  collected_by uuid default auth.uid()
);

do $$
declare
  t text;
begin
  foreach t in array array[
    'payments',
    'invoices',
    'refunds',
    'credit_notes',
    'expenses',
    'cod_collections',
    'invoice_counters',
    'store_credit_ledger'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      $p$create policy "finance only" on public.%I for all to authenticated
      using (public.has_role('manager') or public.has_role('super_admin'))
      with check (public.has_role('manager') or public.has_role('super_admin'))$p$,
      t
    );
    execute format(
      'create trigger trg_audit_%s after insert or update or delete on public.%I
      for each row execute function public.log_change()',
      t,
      t
    );
  end loop;
end
$$;

create policy "own invoices" on public.invoices
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

create policy "own credit" on public.store_credit_ledger
  for select to authenticated
  using (user_id = (select auth.uid()));
