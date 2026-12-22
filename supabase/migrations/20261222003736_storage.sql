-- FAZ-03: private fotoğraf bucket'ı. Dosya yolu: userId/analysisId/uuid.ext

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'analysis-images', 'analysis-images', false, 4194304,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Yalnızca okuma. Ekleme, güncelleme ve silme için policy yoktur; RLS bunları
-- reddeder ve bu işlemler sunucuda yapılır (K-01).
create policy "Sahibi fotoğrafını okur" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'analysis-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
