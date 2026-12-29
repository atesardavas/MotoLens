/** Hesap istemeyen tanıtım sayfaları; üst menü, üç çizgi menü ve alt bilgi buradan okur. */
export const publicPages = [
  { href: "/", label: "Ana sayfa" },
  { href: "/ornek-rapor", label: "Örnek rapor" },
  { href: "/rehber", label: "Alım rehberi" },
  { href: "/hakkinda", label: "Hakkında" },
  { href: "/gizlilik", label: "Gizlilik" },
] as const;

/** Geniş ekranda oturumsuz menüde açıkta duranlar */
export const headerPages = publicPages.slice(1, 4);
