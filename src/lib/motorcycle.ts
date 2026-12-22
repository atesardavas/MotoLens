/** Motosiklet kaydının ortak tipleri ve Türkçe etiketleri. Doğrulama: motorcycle-schema.ts */
import type { Enums } from "@/lib/supabase/database.types";

export type VehicleType = Enums<"vehicle_type">;
export type EngineType = Enums<"engine_type">;

export const CURRENCIES = ["TRY", "EUR", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export type MotorcycleSummary = {
  id: string;
  vehicleType: VehicleType;
  make: string;
  model: string;
  modelYear: number;
  mileageKm: number | null;
  askingPrice: number | null;
  /** Veritabanı üç büyük harfi kabul eder; form yalnızca CURRENCIES yazar. */
  currency: string;
};

export type Motorcycle = MotorcycleSummary & {
  engineType: EngineType;
  listingUrl: string | null;
  notes: string | null;
};

/** Formdaki alan adları */
export type MotorcycleField = Exclude<keyof Motorcycle, "id">;

export const vehicleTypeLabels: Record<VehicleType, string> = {
  motorcycle: "Motosiklet",
  scooter: "Scooter",
};

export const engineTypeLabels: Record<EngineType, string> = {
  petrol: "Benzinli",
  electric: "Elektrikli",
  other: "Diğer",
  unknown: "Bilmiyorum",
};

export const currencyLabels: Record<Currency, string> = {
  TRY: "₺ Lira",
  EUR: "€ Euro",
  USD: "$ Dolar",
};

export function getMotorcycleName({
  make,
  model,
}: Pick<Motorcycle, "make" | "model">): string {
  return `${make} ${model}`;
}
