"use client"; // Sayfa değişince focus'u başlığa taşır (ekran okuyucu ve klavye için).

import { useEffect, useRef, type ReactNode } from "react";

let hasMounted = false;

/**
 * Bu başlık, tarayıcının ilk açtığı sayfaya mı ait? Yalnızca "ilk çalışan başlık"
 * diye bakmak yetmez: kullanıcı, ilk sayfanın başlığı etkileşimli hale gelmeden
 * başka sayfaya geçebilir. Bu yüzden belgenin ilk adresiyle karşılaştırılır.
 */
function isInitialPage(): boolean {
  if (hasMounted) return false;
  hasMounted = true;
  const [entry] = performance.getEntriesByType("navigation");
  return !entry || new URL(entry.name).pathname === window.location.pathname;
}

type PageTitleProps = { className?: string; children: ReactNode };

export function PageTitle({
  className = "text-2xl",
  children,
}: PageTitleProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // İlk açılışta focus tarayıcının varsayılan yerinde kalır.
    if (isInitialPage()) return;
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1 ref={ref} tabIndex={-1} className={className}>
      {children}
    </h1>
  );
}
