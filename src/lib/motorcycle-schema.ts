import { z } from "zod";

import { formatNumber } from "@/lib/format";
import { CURRENCIES, type MotorcycleField } from "@/lib/motorcycle";
import { Constants } from "@/lib/supabase/database.types";

/** Sınırların nedeni: docs/KARAR_KAYITLARI.md K-24. Veritabanı sınırları daha geniştir. */
export const NAME_MAX_LENGTH = 60;
export const NOTES_MAX_LENGTH = 2000;
export const LISTING_URL_MAX_LENGTH = 2048;
export const MIN_MODEL_YEAR = 1900;
export const MAX_MILEAGE_KM = 999_999;
export const MAX_PRICE = 99_999_999;

/** Tarayıcı ve sunucu aynı yazımı kabul eder: 12500 veya 12.500 */
export const GROUPED_NUMBER_PATTERN = String.raw`\d+|\d{1,3}(\.\d{3})+`;
export const YEAR_PATTERN = String.raw`\d{4}`;

export const motorcycleMessages = {
  vehicleType: "Motosiklet mi scooter mı, birini seç.",
  make: "Markayı yaz.",
  model: "Modeli yaz.",
  modelYear: "Model yılını yaz. Örnek: 2019",
  mileageKm: "Yalnızca tam sayı yaz. Örnek: 12.500",
  askingPrice: "Kuruşsuz, yalnızca sayı yaz. Örnek: 185.000",
  listingUrl:
    "Bağlantı https:// ile başlamalı. İlanın adresini kopyalayıp yapıştır.",
} as const;

/** Gelecek yılın modeli önceden satışa çıkabilir; daha ilerisi yazım hatasıdır. */
export function getMaxModelYear(): number {
  return new Date().getFullYear() + 1;
}

const name = (missing: string) =>
  z
    .string()
    .trim()
    .min(1, missing)
    .max(NAME_MAX_LENGTH, `Çok uzun. En fazla ${NAME_MAX_LENGTH} karakter yaz.`)
    .regex(/^\P{Cc}*$/u, "Kullanılamayan bir karakter var. Silip yeniden yaz.");

const groupedNumber = new RegExp(`^(?:${GROUPED_NUMBER_PATTERN})$`);

/** Boş alan "bilinmiyor" demektir ve null olur. */
const optionalNumber = (
  format: string,
  { min, max, range }: { min: number; max: number; range: string },
) =>
  z
    .string()
    .trim()
    .refine((value) => value === "" || groupedNumber.test(value), {
      error: format,
      abort: true,
    })
    .transform((value) =>
      value === "" ? null : Number(value.replaceAll(".", "")),
    )
    .refine((value) => value === null || (value >= min && value <= max), range);

/**
 * Sunucu bu adresi hiç açmaz (T-17); kullanıcı tıklarsa kendi tarayıcısında açılır.
 * İlan herkese açık bir sitededir: IP adresi, yerel ad ve şifre taşıyan adres
 * reddedilir. URL ayrıştırıcısı "2130706433" gibi yazımları da 127.0.0.1'e çevirir.
 */
export function isPublicWebAddress(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname, username, password } = new URL(value);
  if (protocol !== "https:" && protocol !== "http:") return false;
  if (username || password) return false;
  const host = hostname.replace(/\.$/, "");
  if (host.startsWith("[") || /^[\d.]+$/.test(host)) return false;
  return (
    host.includes(".") &&
    !/\.(localhost|local|internal|intranet|lan|home|arpa)$/.test(host)
  );
}

const listingUrl = z
  .string()
  .trim()
  .refine((value) => value === "" || isPublicWebAddress(value), {
    error: motorcycleMessages.listingUrl,
    abort: true,
  })
  .transform((value) => (value === "" ? null : new URL(value).href))
  .refine(
    (value) => value === null || value.length <= LISTING_URL_MAX_LENGTH,
    "Bağlantı çok uzun. Yalnızca ilanın adresini yapıştır.",
  );

const notes = z
  .string()
  // Tarayıcı satır sonunu iki karakter gönderir; sınır görünen metne uygulanır.
  .transform((value) => value.replace(/\r\n?/g, "\n").trim())
  .pipe(
    z
      .string()
      .max(
        NOTES_MAX_LENGTH,
        `Not uzun. En fazla ${formatNumber(NOTES_MAX_LENGTH)} karakter yaz.`,
      )
      .regex(
        /^(?:\P{Cc}|[\n\t])*$/u,
        "Kullanılamayan bir karakter var. Silip yeniden yaz.",
      ),
  )
  .transform((value) => value || null);

export const motorcycleSchema = z.object({
  vehicleType: z.enum(Constants.public.Enums.vehicle_type, {
    error: motorcycleMessages.vehicleType,
  }),
  make: name(motorcycleMessages.make),
  model: name(motorcycleMessages.model),
  modelYear: z
    .string()
    .trim()
    .regex(new RegExp(`^${YEAR_PATTERN}$`), {
      error: motorcycleMessages.modelYear,
      abort: true,
    })
    .transform(Number)
    .refine((year) => year >= MIN_MODEL_YEAR && year <= getMaxModelYear(), {
      error: () =>
        `Yıl ${MIN_MODEL_YEAR} ile ${getMaxModelYear()} arasında olmalı.`,
    }),
  engineType: z.enum(Constants.public.Enums.engine_type, {
    error: "Listeden bir motor tipi seç.",
  }),
  mileageKm: optionalNumber(motorcycleMessages.mileageKm, {
    min: 0,
    max: MAX_MILEAGE_KM,
    range: `Kilometre çok yüksek. En fazla ${formatNumber(MAX_MILEAGE_KM)} yazabilirsin.`,
  }),
  askingPrice: optionalNumber(motorcycleMessages.askingPrice, {
    min: 1,
    max: MAX_PRICE,
    range: `Fiyat 1 ile ${formatNumber(MAX_PRICE)} arasında olmalı. Bilmiyorsan boş bırak.`,
  }),
  currency: z.enum(CURRENCIES, { error: "Listeden bir para birimi seç." }),
  listingUrl,
  notes,
}) satisfies z.ZodObject<Record<MotorcycleField, z.ZodType>>;

export type MotorcycleInput = z.output<typeof motorcycleSchema>;

export const motorcycleIdSchema = z.uuid();
