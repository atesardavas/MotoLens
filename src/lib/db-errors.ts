/**
 * Veritabanı hata kodlarını kullanıcı mesajına çevirir.
 * Formül: ne oldu + neden + ne yapabilirsin (docs/UI_UX_NOTES.md, Bölüm 5).
 * Veritabanının kendi mesajı kullanıcıya gösterilmez; tablo veya değer içerebilir.
 */
export type DbErrorKind =
  | "not_found"
  | "session_expired"
  | "forbidden"
  | "invalid_value"
  | "duplicate"
  | "in_use"
  | "timeout"
  | "unknown";

const kindByCode = new Map<string, DbErrorKind>([
  ["PGRST116", "not_found"], // .single() satır bulamadı
  ["PGRST301", "session_expired"], // oturum belgesi (JWT) geçersiz
  ["PGRST303", "session_expired"], // oturum belgesinin süresi dolmuş
  ["42501", "forbidden"], // izin veya RLS reddi
  ["23502", "invalid_value"], // zorunlu alan boş
  ["23514", "invalid_value"], // check kısıtı
  ["22001", "invalid_value"], // metin çok uzun
  ["22003", "invalid_value"], // sayı sınır dışında
  ["22P02", "invalid_value"], // yanlış biçim (UUID, enum, sayı)
  ["23505", "duplicate"], // benzersiz alan tekrarı
  ["23503", "in_use"], // silmede: bağlı kayıt var (foreign key)
  ["23001", "in_use"], // bağlı kayıt var (on delete restrict)
  ["57014", "timeout"], // sorgu süresi doldu
]);

const NOT_FOUND = {
  title: "Kayıt bulunamadı",
  description: "Silinmiş veya adresi yanlış olabilir. Listeden yeniden seç.",
};

export const dbErrorMessages: Record<
  DbErrorKind,
  { title: string; description: string }
> = {
  not_found: NOT_FOUND,
  session_expired: {
    title: "Oturumun kapandı",
    description: "Uzun süre işlem yapılmamış olabilir. Yeniden giriş yap.",
  },
  // Başkasının kaydının var olduğunu söylememek için "bulunamadı" ile aynıdır.
  forbidden: NOT_FOUND,
  invalid_value: {
    title: "Kaydedilemedi",
    description:
      "Bir alandaki değer eksik veya sınırın dışında. Alanları kontrol edip yeniden dene.",
  },
  duplicate: {
    title: "Kaydedilemedi",
    description: "Aynı kayıt zaten var. Listeni kontrol et.",
  },
  in_use: {
    title: "İşlem tamamlanamadı",
    description:
      "Bu kayda bağlı başka kayıtlar var. Önce bağlı analizleri sil, sonra yeniden dene.",
  },
  timeout: {
    title: "İşlem tamamlanamadı",
    description: "Sunucu zamanında yanıt vermedi. Biraz sonra yeniden dene.",
  },
  unknown: {
    title: "İşlem tamamlanamadı",
    description: "Beklenmeyen bir sorun oluştu. Biraz sonra yeniden dene.",
  },
};

export function getDbErrorKind(code: string | null | undefined): DbErrorKind {
  return kindByCode.get(code ?? "") ?? "unknown";
}
