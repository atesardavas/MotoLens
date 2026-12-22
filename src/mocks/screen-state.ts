/**
 * MOCK — yalnızca FAZ-02 prototipi içindir.
 * Ekranın hangi durumunun gösterileceğini adresten okur: /panel?durum=bos
 * Gerçek veri bağlandıkça ilgili ekranda bu dosyanın kullanımı kaldırılır.
 */
export const screenStateLabels = {
  dolu: "Dolu",
  bos: "Boş",
  yukleniyor: "Yükleniyor",
  hata: "Hata",
  basarili: "Başarılı",
  "devre-disi": "Devre dışı",
  yetersiz: "Yetersiz kanıt",
} as const;

export type ScreenState = keyof typeof screenStateLabels;

/** İlk değer varsayılandır. Listede olmayan her değer varsayılana döner. */
export function parseScreenState<const T extends readonly ScreenState[]>(
  value: string | string[] | undefined,
  allowed: T,
): T[number] {
  return allowed.find((state) => state === value) ?? allowed[0];
}
