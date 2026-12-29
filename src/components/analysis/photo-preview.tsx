"use client"; // Süresi dolan bağlantı tarayıcıda fark edilir.

import { ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type PhotoPreviewProps = {
  src: string | null;
  alt: string;
  /** Küçük kutuda yalnızca ikon görünür; açıklama yanındaki metindedir. */
  compact?: boolean;
  /** İlk ekrandaki büyük fotoğraf: kaydırmayı beklemeden iner. */
  eager?: boolean;
};

/** Özel fotoğrafın küçük önizlemesi. Üst öğe konumlu (relative) ve sabit oranlıdır. */
export function PhotoPreview({
  src,
  alt,
  compact = false,
  eager = false,
}: PhotoPreviewProps) {
  const [brokenSrc, setBrokenSrc] = useState<string>();
  if (src && src !== brokenSrc) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        // Özel fotoğraf Next.js önbelleğine girmez; dosya zaten küçüktür (K-06).
        unoptimized
        // Süs niteliğindeki küçük resim, metnin ve kodun inmesini geciktirmez.
        fetchPriority={eager ? "high" : compact ? "low" : undefined}
        loading={eager ? "eager" : "lazy"}
        className="object-cover"
        onError={() => setBrokenSrc(src)}
      />
    );
  }
  return (
    <span className="text-muted-foreground grid justify-items-center gap-1 p-3 text-center text-sm">
      <ImageOff aria-hidden className="size-6" />
      {compact ? null : "Önizleme açılamadı. Sayfayı yenile."}
    </span>
  );
}
