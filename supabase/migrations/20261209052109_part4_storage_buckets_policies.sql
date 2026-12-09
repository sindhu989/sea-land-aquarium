-- Part 4: Storage buckets and storage.objects RLS policies

insert into storage.buckets (id, name, public, file_size_limit)
values
  ('product-media', 'product-media', true, 52428800),
  ('claim-media', 'claim-media', false, 52428800),
  ('packing-photos', 'packing-photos', false, 5242880),
  ('invoices', 'invoices', false, 5242880),
  ('documents', 'documents', false, 10485760)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit;

create policy "public read product media" on storage.objects
  for select
  using (bucket_id = 'product-media');

create policy "staff write product media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-media' and public.is_staff());

create policy "staff update product media" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-media' and public.is_staff())
  with check (bucket_id = 'product-media' and public.is_staff());

create policy "staff delete product media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-media' and public.is_staff());

create policy "customer uploads own claim media" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'claim-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "read own claim media or staff" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'claim-media'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.is_staff()
    )
  );

create policy "staff packing photos" on storage.objects
  for all to authenticated
  using (bucket_id = 'packing-photos' and public.is_staff())
  with check (bucket_id = 'packing-photos' and public.is_staff());

create policy "staff read invoices" on storage.objects
  for select to authenticated
  using (bucket_id = 'invoices' and public.is_staff());

create policy "super admin documents" on storage.objects
  for all to authenticated
  using (bucket_id = 'documents' and public.has_role('super_admin'))
  with check (bucket_id = 'documents' and public.has_role('super_admin'));
