export const APP_NAME = "Motolens";
export const APP_DESCRIPTION =
  "Motosiklet ve scooter ilan fotoğrafları için açıklamalı ön değerlendirme. Ekspertiz değildir.";

/**
 * globals.css tokenlarının hex karşılığı: manifest ve tema rengi CSS değişkeni okuyamaz.
 * Eşitliği tests/unit/manifest.test.ts denetler.
 */
export const BRAND_COLORS = {
  /** --card: üst menünün zemini */
  headerLight: "#ffffff",
  headerDark: "#152327",
  /** --background: açılış ekranı */
  backgroundLight: "#f2f7f8",
} as const;
