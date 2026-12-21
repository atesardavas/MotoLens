
# Veri Modeli Taslağı

> Bu bir başlangıç taslağıdır. Gerçek migration'lar FAZ-03'te hazırlanır; alan tipleri ve kısıtlar migration öncesi gözden geçirilmelidir.

## Tablolar

### `profiles`
- `id`: UUID, `auth.users.id` ile birebir, primary key
- `display_name`: text, nullable, uzunluk limiti
- `created_at`, `updated_at`: timestamptz

### `motorcycles`
- `id`: UUID, primary key
- `owner_id`: UUID, `profiles.id` / `auth.users.id` foreign key
- `vehicle_type`: enum (`motorcycle`, `scooter`)
- `make`, `model`: text
- `model_year`: smallint; mantıklı aralık constraint'i
- `mileage_km`: integer, nullable; negatif olamaz
- `engine_type`: enum veya kontrollü text (`petrol`, `electric`, `other`, `unknown`)
- `asking_price`: numeric, nullable; negatif olamaz
- `currency`: text, varsayılan `TRY`
- `listing_url`: text, nullable; yalnızca gösterim için, otomatik fetch yapılmaz
- `notes`: text, nullable, uzunluk limiti
- `created_at`, `updated_at`: timestamptz

### `analyses`
- `id`: UUID, primary key
- `owner_id`: UUID, kullanıcı kimliği
- `motorcycle_id`: UUID, `motorcycles.id` foreign key
- `status`: enum (`draft`, `pending`, `processing`, `completed`, `failed`); varsayılan `draft`. Geçişler: `docs/MIMARI_OZET.md` → Bölüm 4
- `provider`: text, nullable
- `model`: text, nullable
- `result`: JSONB, nullable; yalnızca doğrulanmış AI çıktı şeması
- `error_code`: text, nullable; hassas teknik detay içermez
- `created_at`, `updated_at`, `completed_at`: timestamptz

### `analysis_images`
- `id`: UUID, primary key
- `owner_id`: UUID
- `analysis_id`: UUID, `analyses.id` foreign key
- `storage_path`: text, benzersiz
- `mime_type`: text
- `size_bytes`: integer
- `sort_order`: smallint
- `created_at`: timestamptz

## İlişkiler

- Bir kullanıcının çok sayıda motosiklet kaydı olabilir.
- Bir motosikletin zaman içinde birden çok analizi olabilir.
- Bir analizde izin verilen sayıda fotoğraf bulunur.
- Her kayıt ve dosya sahibi için `owner_id` tutulması erişim politikalarını ve sahiplik kontrollerini kolaylaştırır. Sütun adı her tabloda `owner_id`'dir; `user_id` kullanılmaz.
- Bileşik foreign key (iki sütunlu bağ) sahiplik tutarlılığını veritabanında garanti eder:
  - `analyses(motorcycle_id, owner_id)` → `motorcycles(id, owner_id)`
  - `analysis_images(analysis_id, owner_id)` → `analyses(id, owner_id)`
  - Bunun için `motorcycles` ve `analyses` tablolarında `unique (id, owner_id)` bulunur.

## RLS ilkeleri

- `motorcycles`: kullanıcı yalnızca `auth.uid() = owner_id` olan satırları okuyabilir, ekleyebilir, güncelleyebilir ve silebilir.
- `analyses` ve `analysis_images`: kullanıcı kendi satırlarını **yalnızca okuyabilir**. Ekleme, güncelleme ve silme sunucuda yapılır; `anon` ve `authenticated` rollerinden bu yetkiler kaldırılır (K-01).
- `profiles` için kullanıcı yalnızca kendi profilini okuyup güncelleyebilir.
- Policy ifadesi basit kalır (`auth.uid() = owner_id`). Fotoğraf–analiz ve analiz–motosiklet sahipliğinin tutarlılığını bileşik foreign key korur.
- Storage object path, kullanıcı kimliği ile başlar; bucket private olur ve policy path ile oturum sahibini ilişkilendirir. Kullanıcıya yalnızca okuma policy'si yazılır; yükleme ve silme sunucudan yapılır.
- Admin/service işlemleri gerekiyorsa kapsamı dar tutulur ve istemciye açılmaz.

## İndeksler

- `motorcycles(owner_id, created_at desc)`
- `analyses(owner_id, created_at desc)`
- `analyses(motorcycle_id, created_at desc)`
- `analysis_images(analysis_id, sort_order)`

## Veri yaşam döngüsü

Kullanıcı hesabını veya analizini sildiğinde ilişkili fotoğraf nesnelerinin de silinmesi gerekir. DB cascade ile storage dosya silme aynı mekanizma değildir; güvenilir sunucu işlemi/cleanup yaklaşımı tasarlanmalıdır. Silme başarısızlıkları gözlemlenebilir ve tekrar denenebilir olmalıdır. Sıra: önce Storage API ile dosyalar, sonra DB kaydı veya hesap (K-04).

## FAZ-03'ten önce karar bekleyenler

Rate limit sayacı (A-08), idempotency anahtarı (A-09), AI maliyeti alanları (A-10), önizleme yolu (A-11) ve motosiklet silinince bağlı kayıtlar (A-12). Ayrıntı: `docs/ACIK_KARARLAR.md`. Bu alanlar onaylanmadan şemaya eklenmez.
