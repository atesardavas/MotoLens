const MAX_PAGE = 1000;

/** ?sayfa= değerini okur; geçersiz her değer ilk sayfadır. */
export function parsePageNumber(value: string | string[] | undefined): number {
  if (typeof value !== "string" || !/^\d{1,4}$/.test(value)) return 1;
  return Math.min(Math.max(Number(value), 1), MAX_PAGE);
}
