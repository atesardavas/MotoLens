# Git ve GitHub Çalışma Kuralları

> Motolens'in geliştirmesi düzenli olarak GitHub üzerinden yürütülür (Final Proje Dosyası C-e). Bu kural her oturumda otomatik yüklenir.

## Dallar (branch)
- `main` her zaman çalışan ve denetimden geçmiş kodu içerir. `main` dalına doğrudan geliştirme commit'i atma.
- Her faz kendi dalında yapılır: `faz-00`, `faz-01`, … `faz-12`. Düzeltmeler aynı dalda yapılır.
- Faz denetimi `GEÇİŞE HAZIR` kararı verdikten sonra dal, Pull Request ile `main`'e birleştirilir (merge).

## Commit
- Küçük ve anlamlı commit'ler at: bir görev veya bir düzeltme = bir commit. "Her şeyi tek commit'te yükle" yapılmaz.
- Mesaj biçimi: `faz-XX: kısa açıklama` (Türkçe, şimdiki zaman). Örnekler:
  - `faz-03: analyses tablosu ve owner RLS policy eklendi`
  - `faz-06: dosya imzası kontrolü ve EXIF silme eklendi`
  - `faz-06: denetim düzeltmesi — signed URL süresi 10 dk yapıldı`
- Commit atmadan önce: `git status` ve `git diff` incelenir. Uygun fazdan itibaren `npm run lint`, `npm run typecheck` ve ilgili testler geçmelidir.

## Güvenlik (01-security.md ile birlikte)
- `.env*`, anahtar, token, kişisel veri veya gerçek kullanıcı fotoğrafı asla commit edilmez. `.gitignore`'u gevşetme.
- Yanlışlıkla bir sır commit edilirse: anahtar **hemen iptal edilip yenilenir**. Sadece dosyayı silmek yetmez, çünkü sır git geçmişinde kalır.
- `git push --force` ve geçmişi yeniden yazan komutlar kullanıcının açık onayı olmadan çalıştırılmaz.

## Push ve kayıt
- Her oturumun sonunda faz dalı GitHub'a push edilir. Böylece ilerleme günlük olarak GitHub'da görünür.
- Faz kapanınca faz dosyasındaki **Faz sonu notu** bölümüne PR bağlantısı veya son commit kimliği yazılır.
- `README.md` içindeki GitHub linki ve canlı demo linki, Final Proje Dosyası kapak sayfasıyla aynı tutulur.
