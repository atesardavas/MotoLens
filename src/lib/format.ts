const numberFormat = new Intl.NumberFormat("tr-TR", {
  maximumFractionDigits: 0,
});

const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "long",
  // Sunucu başka bir saat diliminde çalışsa da Türkiye tarihi gösterilir.
  timeZone: "Europe/Istanbul",
});

export function formatKm(km: number): string {
  return `${numberFormat.format(km)} km`;
}

export function formatPrice(amount: number): string {
  return `${numberFormat.format(amount)} ₺`;
}

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}
