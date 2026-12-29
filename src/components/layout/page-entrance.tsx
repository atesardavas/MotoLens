import type { ReactNode } from "react";

/**
 * Sayfa değişince içerik alttan gelip yerine oturur, üstünden bir ışık geçer.
 * template.tsx dosyalarında kullanılır: Next.js bunları her geçişte yeniden kurar,
 * iskeletten içeriğe geçişte kurmaz. Böylece hareket bir kez oynar.
 */
export function PageEntrance({ children }: { children: ReactNode }) {
  return (
    <>
      <div aria-hidden className="light-pass max-h-svh" />
      <div className="arrive">{children}</div>
    </>
  );
}
