import type { MetadataRoute } from "next";

import { APP_DESCRIPTION, APP_NAME, BRAND_COLORS } from "@/lib/brand";

/** Ana ekrana ekleme bilgisi. Çevrimdışı çalışma (service worker) bilerek yoktur (K-38). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: APP_NAME,
    short_name: APP_NAME,
    description: APP_DESCRIPTION,
    lang: "tr",
    start_url: "/panel",
    scope: "/",
    display: "standalone",
    background_color: BRAND_COLORS.backgroundLight,
    theme_color: BRAND_COLORS.headerLight,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
