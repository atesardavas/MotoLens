import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

type PaginationProps = {
  path: string;
  page: number;
  hasNext: boolean;
  /** Sayfa değişince korunacak adres değerleri */
  query?: Record<string, string>;
};

/** Tek sayfalık listede görünmez. */
export function Pagination({ path, page, hasNext, query }: PaginationProps) {
  if (page === 1 && !hasNext) return null;
  const getHref = (target: number) => {
    const params = new URLSearchParams(query);
    if (target > 1) params.set("sayfa", String(target));
    return params.size > 0 ? `${path}?${params}` : path;
  };
  const linkClass = buttonVariants({ variant: "secondary" });
  return (
    <nav
      aria-label="Liste sayfaları"
      className="mt-6 flex flex-wrap items-center gap-3"
    >
      {page > 1 ? (
        <Link href={getHref(page - 1)} className={linkClass}>
          Önceki
        </Link>
      ) : null}
      <span aria-current="page">Sayfa {page}</span>
      {hasNext ? (
        <Link href={getHref(page + 1)} className={linkClass}>
          Sonraki
        </Link>
      ) : null}
    </nav>
  );
}
