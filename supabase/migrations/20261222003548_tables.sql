-- FAZ-03: tablolar, kısıtlar ve indeksler.
-- Erişim kuralları bir sonraki migration'dadır. Açıklama: docs/VERITABANI.md

-- Bundan sonra oluşturulan tablo ve fonksiyonlar API rollerine kapalı başlar.
alter default privileges in schema public
  revoke all on tables from anon, authenticated, service_role;
alter default privileges in schema public
  revoke all on sequences from anon, authenticated, service_role;
alter default privileges in schema public
  revoke execute on functions from anon, authenticated, service_role;
-- PostgreSQL her yeni fonksiyonu herkese açar; şemaya özel kural bunu kapatmaz.
alter default privileges revoke execute on functions from public;

create type public.vehicle_type as enum ('motorcycle', 'scooter');
create type public.engine_type as enum ('petrol', 'electric', 'other', 'unknown');
create type public.analysis_status as enum
  ('draft', 'pending', 'processing', 'completed', 'failed');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (
    char_length(display_name) <= 80 and btrim(display_name) <> ''
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.motorcycles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  vehicle_type public.vehicle_type not null,
  make text not null check (char_length(make) <= 60 and btrim(make) <> ''),
  model text not null check (char_length(model) <= 60 and btrim(model) <> ''),
  -- Üst sınır sabittir; "gelecek yıldan büyük olamaz" kontrolü FAZ-05'te Zod'dadır.
  model_year smallint not null check (model_year between 1900 and 2100),
  mileage_km integer check (mileage_km between 0 and 2000000),
  engine_type public.engine_type not null default 'unknown',
  -- between, "NaN" (sayı olmayan) değeri de reddeder.
  asking_price numeric(12, 2) check (asking_price between 0 and 9999999999.99),
  currency text not null default 'TRY' check (currency ~ '^[A-Z]{3}$'),
  -- Yalnızca gösterim içindir; sunucu bu adresi hiç açmaz (T-17).
  listing_url text check (
    char_length(listing_url) <= 2048 and listing_url ~* '^https?://[^[:space:]]+$'
  ),
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Bileşik foreign key'in hedefi (K-06).
  unique (id, owner_id)
);

create table public.analyses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  motorcycle_id uuid not null,
  status public.analysis_status not null default 'draft',
  provider text check (char_length(provider) <= 100),
  model text check (char_length(model) <= 100),
  result jsonb check (jsonb_typeof(result) = 'object'),
  -- Kısa sabit kod; hata ayrıntısı veya kişisel veri yazılamaz.
  error_code text check (error_code ~ '^[a-z][a-z0-9_]{0,49}$'),
  -- A-10: bu kaydın bütün denemelerinin toplamı.
  input_tokens integer check (input_tokens >= 0),
  output_tokens integer check (output_tokens >= 0),
  cost_usd numeric(10, 6) check (cost_usd between 0 and 9999.999999),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (id, owner_id),
  -- A-12: analizi olan motosiklet silinemez; önce sunucu analizleri siler.
  constraint analyses_motorcycle_owner_fkey
    foreign key (motorcycle_id, owner_id)
    references public.motorcycles (id, owner_id) on delete restrict,
  -- Rapor yalnızca "completed", hata kodu yalnızca "failed" kaydında bulunur.
  constraint analyses_status_fields_check check (
    (status = 'completed') = (result is not null)
    and (status = 'completed') = (completed_at is not null)
    and (status = 'failed') = (error_code is not null)
  )
);

create table public.analysis_images (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  analysis_id uuid not null,
  storage_path text not null unique,
  preview_path text not null unique, -- A-11
  mime_type text not null
    check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes integer not null check (size_bytes between 1 and 4194304),
  -- 0–5 ve benzersiz: aynı anda gelen istekler de 6 fotoğraf sınırını aşamaz.
  sort_order smallint not null check (sort_order between 0 and 5),
  created_at timestamptz not null default now(),
  unique (analysis_id, sort_order),
  constraint analysis_images_analysis_owner_fkey
    foreign key (analysis_id, owner_id)
    references public.analyses (id, owner_id) on delete cascade,
  -- Dosya yolu, kaydın sahibi ve analiziyle aynı olmak zorundadır.
  constraint analysis_images_path_check check (
    starts_with(storage_path, owner_id::text || '/' || analysis_id::text || '/')
    and starts_with(preview_path, owner_id::text || '/' || analysis_id::text || '/')
    and storage_path <> preview_path
  )
);

create index motorcycles_owner_created_idx
  on public.motorcycles (owner_id, created_at desc);
create index analyses_owner_created_idx
  on public.analyses (owner_id, created_at desc);
create index analyses_motorcycle_created_idx
  on public.analyses (motorcycle_id, created_at desc);
-- Süren analizleri bulmak için; biten kayıtlar indekste yer kaplamaz.
create index analyses_owner_active_idx
  on public.analyses (owner_id, status)
  where status in ('pending', 'processing');

-- clock_timestamp(): her güncelleme ayrı bir zaman alır. FAZ-07 bununla
-- geç gelen AI sonucunu ayırt edebilir (A-09).
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

create trigger set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.motorcycles
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.analyses
  for each row execute function public.set_updated_at();

-- Hesap açılınca boş profil oluşur. Kayıtta gönderilen ek bilgi kullanılmaz.
create function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger create_profile_for_new_user after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

revoke all on function public.set_updated_at(), public.create_profile_for_new_user()
  from public, anon, authenticated, service_role;
