const numberFormat = new Intl.NumberFormat("tr-TR", {
  maximumFractionDigits: 0,
});

const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "long",
  // Sunucu başka bir saat diliminde çalışsa da Türkiye tarihi gösterilir.
  timeZone: "Europe/Istanbul",
});

/** Form alanlarında ve metinde aynı yazım: 12.500 */
export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function formatKm(km: number): string {
  return `${formatNumber(km)} km`;
}

const currencySymbols = new Map([
  ["TRY", "₺"],
  ["EUR", "€"],
  ["USD", "$"],
]);

export function formatPrice(amount: number, currency = "TRY"): string {
  return `${formatNumber(amount)} ${currencySymbols.get(currency) ?? currency}`;
}

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}
