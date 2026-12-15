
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
- `status`: enum (`pending`, `processing`, `completed`, `failed`)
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
- Her kayıt ve dosya sahibi için `owner_id` tutulması erişim politikalarını ve sahiplik kontrollerini kolaylaştırır.

## RLS ilkeleri

- Kullanıcı yalnızca `auth.uid() = owner_id` olan satırları okuyabilir, ekleyebilir, güncelleyebilir ve silebilir.
- `profiles` için kullanıcı yalnızca kendi profilini okuyup güncelleyebilir.
- `analysis_images` için erişim, ilgili analizin sahibine bağlı olmalıdır; yalnızca satırdaki `owner_id` alanına güvenmek yerine ilişki/sahiplik tutarlılığı da kontrol edilmelidir.
- Storage object path, kullanıcı kimliği ile başlar; bucket private olur ve policy path ile oturum sahibini ilişkilendirir.
- Admin/service işlemleri gerekiyorsa kapsamı dar tutulur ve istemciye açılmaz.

## İndeksler

- `motorcycles(owner_id, created_at desc)`
- `analyses(owner_id, created_at desc)`
- `analyses(motorcycle_id, created_at desc)`
- `analysis_images(analysis_id, sort_order)`

## Veri yaşam döngüsü

Kullanıcı hesabını veya analizini sildiğinde ilişkili fotoğraf nesnelerinin de silinmesi gerekir. DB cascade ile storage dosya silme aynı mekanizma değildir; güvenilir sunucu işlemi/cleanup yaklaşımı tasarlanmalıdır. Silme başarısızlıkları gözlemlenebilir ve tekrar denenebilir olmalıdır.
