import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

type PaginationProps = { path: string; page: number; hasNext: boolean };

/** Tek sayfalık listede görünmez. */
export function Pagination({ path, page, hasNext }: PaginationProps) {
  if (page === 1 && !hasNext) return null;
  const linkClass = buttonVariants({ variant: "secondary" });
  return (
    <nav
      aria-label="Liste sayfaları"
      className="mt-6 flex flex-wrap items-center gap-3"
    >
      {page > 1 ? (
        <Link
          href={page === 2 ? path : `${path}?sayfa=${page - 1}`}
          className={linkClass}
        >
          Önceki
        </Link>
      ) : null}
      <span aria-current="page">Sayfa {page}</span>
      {hasNext ? (
        <Link href={`${path}?sayfa=${page + 1}`} className={linkClass}>
          Sonraki
        </Link>
      ) : null}
    </nav>
  );
}
