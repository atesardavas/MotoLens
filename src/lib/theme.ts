/** Tema tercihi (K-67). Çerez yoksa cihazın ayarı geçerlidir. */
export const THEME_COOKIE = "tema";
export const THEMES = ["acik", "karanlik"] as const;
export type Theme = (typeof THEMES)[number];

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

/** Çerez dışarıdan gelir; bilinen iki değer dışındaki her şey yok sayılır. */
export function parseTheme(value: unknown): Theme | undefined {
  return THEMES.find((theme) => theme === value);
}

/** Kişisel bilgi taşımaz; düğme yazdığı için tarayıcı kodu okuyabilir. */
export function getThemeCookie(theme: Theme, isSecure: boolean): string {
  const attributes = `Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax`;
  return `${THEME_COOKIE}=${theme}; ${attributes}${isSecure ? "; Secure" : ""}`;
}

/** Tarayıcı çubuğunun rengi: seçim varsa tek renk, yoksa cihazın ayarına göre iki renk */
export function getThemeColor(
  theme: Theme | undefined,
  light: string,
  dark: string,
) {
  if (theme) return theme === "acik" ? light : dark;
  return [
    { media: "(prefers-color-scheme: light)", color: light },
    { media: "(prefers-color-scheme: dark)", color: dark },
  ];
}
