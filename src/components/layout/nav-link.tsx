"use client"; // Hangi sayfada olduğumuzu adresten okur.

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavLinkProps = { href: string; children: ReactNode };

export function NavLink({ href, children }: NavLinkProps) {
  const pathname = usePathname();
  const inSection = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : inSection ? "true" : undefined}
      data-active={inSection || undefined}
      className="text-muted-foreground hover:text-foreground data-active:border-primary data-active:text-primary flex min-h-14 flex-col items-center justify-center gap-0.5 border-t-2 border-transparent text-sm font-semibold transition-colors motion-reduce:transition-none md:min-h-16 md:flex-row md:gap-2 md:border-t-0 md:border-b-2 md:px-4 md:text-base"
    >
      {children}
    </Link>
  );
}
