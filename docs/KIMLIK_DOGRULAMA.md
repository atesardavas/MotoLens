# Kimlik Doğrulama ve Oturum

Kararlar: `docs/KARAR_KAYITLARI.md` K-14 – K-21. Akışlar: `docs/EKRANLAR_VE_AKISLAR.md` 2.1 ve 2.2.

## 1. Nasıl çalışır?

| Parça | İşi |
|---|---|
| `src/proxy.ts` | Her sayfadan önce çalışır: süresi dolan oturumu yeniler, oturumsuz ziyaretçiyi girişe yollar, CSP'yi (tarayıcıya hangi script'in çalışabileceğini söyleyen kural) ekler |
| `src/lib/server/session.ts` | Oturumun okunduğu tek yer. Korunan her sayfa ve server action `requireUser()` ile başlar |
| `src/lib/server/auth-service.ts` | Kayıt, giriş, çıkış, şifre sıfırlama |
| `src/lib/server/rate-limit.ts` | Deneme sınırları (K-17) |
| `src/lib/server/admin-service.ts` | Yönetici paneli: `requireAdmin()` yetkiyi her istekte yeniden okur, yetkisize 404 verir (K-66) |
| `src/lib/auth/routes.ts` | Korunan sayfa listesi ve güvenli `?next=` kontrolü |
| `src/app/auth/confirm/route.ts` | E-postadaki bağlantıyı karşılar |

- Oturum imzası sunucuda, Supabase'in açık anahtarıyla doğrulanır; her istekte Supabase'e gidilmez. Bedeli: başka cihazdan kapatılan oturum, o cihazda en fazla 1 saat (belge süresi) daha okunabilir.
- Yeni şifre yalnızca e-postadaki bağlantı son 15 dakikada açıldıysa belirlenebilir. Supabase de kendi tarafında mevcut şifreyi ister.
- Hesap silme şifreyi yeniden sorar (`verifyPassword`). Deneme ayrı bir oturumda yapılır ve hemen kapatılır; kullanıcının oturumu değişmez.
- Başarısız giriş ve e-posta istekleri en az 1,2 sn sürer; süreden hesabın varlığı anlaşılmaz. Doğru giriş bekletilmez.
- **Yeni kişisel sayfa eklerken:** `PROTECTED_PATHS` listesine yaz ve sayfaya `requireUser()` koy. `tests/unit/auth-routes.test.ts` unutulanı yakalar.

## 2. Yerelde deneme

`npm run db:start` sonrası `npx supabase status` komutundaki yerel değerleri `.env.local` dosyasına yaz, `npm run dev` ile aç. Gönderilen e-postalar gerçek kişiye gitmez; http://127.0.0.1:54324 adresindeki test kutusunda görünür.

## 3. Bulutta yapılacak ayarlar (kullanıcı)

`supabase/config.jsonc` yalnızca yereli ayarlar. Aynı ayarlar panelden elle girilir:

1. **Supabase → Authentication → URL Configuration:** Site URL `https://motolens-gilt.vercel.app`
2. **Supabase → Authentication → Sign In / Providers → Email:** "Confirm email" açık, en az şifre uzunluğu 8, "Secure password change" ve mevcut şifreyi isteme ayarı açık.
3. **Supabase → Authentication → Emails:** "Confirm sign up" için `supabase/templates/confirmation.html`, "Reset password" için `supabase/templates/recovery.html` içeriği yapıştırılır. Konular: "Motolens: e-posta adresini doğrula" ve "Motolens: yeni şifre belirle". Bu yapılmazsa e-postadaki bağlantı çalışmaz.
4. **Vercel → Settings → Environment Variables:** `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`. Sonra yeniden yayınlanır (Redeploy). Anahtar sohbete yazılmaz.

Supabase'in hazır e-posta servisi saatte 2 mesaj ve yalnızca proje ekibinin adreslerine gönderir. Başka adresle kayıt, FAZ-11'de e-posta servisi kurulana kadar yayında tamamlanamaz (K-15).

**Şablonlar panelde değiştirilemiyorsa** (kullanıcı 22.12.2026'da bildirdi; nedeni doğrulanmadı): FAZ-11'deki e-posta servisine kadar beklenir. O zamana kadar hesap **Authentication → Users → Add user** ile, "Auto Confirm User" işaretlenerek açılır.
