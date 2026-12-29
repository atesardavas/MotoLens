"use client"; // Bulunulan sayfayı işaretler, tıklanınca menüyü kapatır.

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type MenuLinkProps = { href: string; className?: string; children: ReactNode };

export function MenuLink({ href, className = "", children }: MenuLinkProps) {
  const isCurrent = usePathname() === href;
  return (
    <Link
      href={href}
      // prefetch kapalı: menü her sayfada; bütün sayfaların kodu inmesin.
      prefetch={false}
      aria-current={isCurrent ? "page" : undefined}
      onClick={({ currentTarget }) =>
        currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()
      }
      className={`min-h-11 items-center font-semibold underline-offset-8 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-2 ${className}`}
    >
      {children}
    </Link>
  );
}
