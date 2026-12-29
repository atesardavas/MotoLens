export const APP_NAME = "Motolens";
export const APP_DESCRIPTION =
  "Motosiklet ve scooter ilan fotoğrafları için açıklamalı ön değerlendirme. Ekspertiz değildir.";

/**
 * globals.css tokenlarının hex karşılığı: manifest ve tema rengi CSS değişkeni okuyamaz.
 * Eşitliği tests/unit/manifest.test.ts denetler.
 */
export const BRAND_COLORS = {
  /** --background: kişisel sayfaların üst menüsü ve açılış ekranı */
  headerLight: "#ffffff",
  headerDark: "#06151a",
  backgroundLight: "#ffffff",
  /** --hero: herkese açık sayfaların üst menüsü */
  heroLight: "#002730",
  heroDark: "#002d38",
} as const;
