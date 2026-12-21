export function formatCurrency(
  amount: number | string | null | undefined,
  currency = 'INR',
  locale = 'en-IN',
): string {
  const numericAmount = Number(amount);
  const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0;

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function calculateDiscountPercent(
  originalPrice: number | null | undefined,
  salePrice: number | null | undefined,
): number {
  const orig = Number(originalPrice);
  const sale = Number(salePrice);
  if (!Number.isFinite(orig) || !Number.isFinite(sale) || orig <= 0 || sale >= orig) {
    return 0;
  }
  return Math.round(((orig - sale) / orig) * 100);
}

export function formatOrderDate(value: string | Date | null | undefined): string {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
