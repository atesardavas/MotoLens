"use client"; // Sayfa değişince focus'u başlığa taşır (ekran okuyucu ve klavye için).

import { useEffect, useRef, type ReactNode } from "react";

let isFirstPage = true;

type PageTitleProps = { className?: string; children: ReactNode };

export function PageTitle({
  className = "text-2xl",
  children,
}: PageTitleProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (isFirstPage) {
      isFirstPage = false; // İlk açılışta focus tarayıcının varsayılan yerinde kalır.
      return;
    }
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1 ref={ref} tabIndex={-1} className={className}>
      {children}
    </h1>
  );
}
