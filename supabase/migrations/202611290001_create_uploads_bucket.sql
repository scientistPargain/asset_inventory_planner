insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uploads', 'uploads', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

create policy "Uploads are publicly readable" on storage.objects
  for select using (bucket_id = 'uploads');

create policy "Authenticated users can upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'uploads');

create policy "Users can update own uploads" on storage.objects
  for update to authenticated using (bucket_id = 'uploads' and owner = auth.uid());

create policy "Users can delete own uploads" on storage.objects
  for delete to authenticated using (bucket_id = 'uploads' and owner = auth.uid());
