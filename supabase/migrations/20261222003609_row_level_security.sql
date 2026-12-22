-- FAZ-03: RLS (satır düzeyinde erişim kuralı) ve tablo izinleri.
-- "(select auth.uid())" yazımı, kimliği her satırda değil sorgu başına bir kez okur.

alter table public.profiles enable row level security;
alter table public.motorcycles enable row level security;
alter table public.analyses enable row level security;
alter table public.analysis_images enable row level security;

-- Supabase'in hazır izinleri kaldırılır (truncate dahil; truncate RLS'e bakmaz).
revoke all
  on public.profiles, public.motorcycles, public.analyses, public.analysis_images
  from anon, authenticated, service_role;

-- profiles: okuma ve yalnızca görünen adı değiştirme
grant select, update (display_name) on public.profiles to authenticated;

create policy "Sahibi profilini okur" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);
create policy "Sahibi profilini günceller" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- motorcycles: sahibi her işlemi yapar; sahip ve kayıt tarihi sonradan değişmez
grant select, delete on public.motorcycles to authenticated;
grant insert (
  owner_id, vehicle_type, make, model, model_year, mileage_km,
  engine_type, asking_price, currency, listing_url, notes
) on public.motorcycles to authenticated;
grant update (
  vehicle_type, make, model, model_year, mileage_km,
  engine_type, asking_price, currency, listing_url, notes
) on public.motorcycles to authenticated;

create policy "Sahibi motosikletini okur" on public.motorcycles
  for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "Sahibi motosiklet ekler" on public.motorcycles
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "Sahibi motosikletini günceller" on public.motorcycles
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "Sahibi motosikletini siler" on public.motorcycles
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- analyses ve analysis_images: kullanıcıya salt okunur (K-01)
grant select on public.analyses, public.analysis_images to authenticated;

create policy "Sahibi analizini okur" on public.analyses
  for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "Sahibi fotoğraf kaydını okur" on public.analysis_images
  for select to authenticated
  using ((select auth.uid()) = owner_id);

-- Sunucu (secret anahtar) RLS'i atlar; izinleri yine de gerektiği kadardır.
grant select on public.profiles, public.motorcycles to service_role;
grant select, insert, update, delete
  on public.analyses, public.analysis_images to service_role;
