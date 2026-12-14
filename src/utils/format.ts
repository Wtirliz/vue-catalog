const priceFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

export function formatPrice(value: number): string {
  return priceFormatter.format(value)
}

/** Ціна зі знижкою, округлена до центів. */
export function finalPrice(product: { price: number; discountPercentage: number }): number {
  return Math.round(product.price * (1 - product.discountPercentage / 100) * 100) / 100
}

export function pluralize(count: number, [one, few, many]: [string, string, string]): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}
