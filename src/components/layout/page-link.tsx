import Link from "next/link";
import type { ReactNode } from "react";

type PageLinkProps = {
  href: string;
  /** Koyu zeminde açık renk */
  onHero?: boolean;
  children: ReactNode;
};

/** Metin içindeki ikincil yönlendirme. prefetch kapalı: gidilmeyen sayfanın kodu inmez. */
export function PageLink({ href, onHero = false, children }: PageLinkProps) {
  return (
    <Link
      href={href}
      prefetch={false}
      className={`inline-flex min-h-11 w-fit items-center font-semibold underline underline-offset-4 max-md:justify-self-start ${
        onHero ? "text-hero-foreground" : "text-primary"
      }`}
    >
      {children}
    </Link>
  );
}
