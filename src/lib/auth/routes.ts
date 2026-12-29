/** Oturum isteyen sayfalar. Yeni bir kişisel sayfa eklenince buraya da yazılır (yönetim paneli hariç, bkz. lib/admin.ts). */
const PROTECTED_PATHS = ["/panel", "/motosikletler", "/analizler", "/profil"];

/** Oturumu açık olanın işine yaramayan sayfalar; panele yönlendirilir. */
const GUEST_PATHS = [
  "/giris",
  "/kayit",
  "/sifremi-unuttum",
  "/dogrulama-gonder",
];

export const HOME_PATH = "/panel";

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function isGuestPath(pathname: string): boolean {
  return GUEST_PATHS.includes(pathname);
}

/**
 * Giriş sonrası gidilecek yer. Yalnızca uygulamadaki kişisel sayfalar kabul
 * edilir; başka site, protokol veya bozuk adres panele döner (T-12).
 */
export function safeNextPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return HOME_PATH;
  const base = "http://uygulama.invalid";
  if (!URL.canParse(value, base)) return HOME_PATH;
  const url = new URL(value, base);
  // Tarayıcı "/\t/site" gibi yazımları "//site" okur; kontrol çözülmüş adreste yapılır.
  if (url.origin !== base || !isProtectedPath(url.pathname)) return HOME_PATH;
  return `${url.pathname}${url.search}`;
}

export function loginPath(
  next: string,
  notice?: "oturum-bitti" | "ulasilamadi",
): string {
  const query = new URLSearchParams({ next });
  if (notice) query.set("durum", notice);
  return `/giris?${query}`;
}
