export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}

export function formatPrice(n: number) {
  return `₹${n.toLocaleString('en-IN')}`
}

export const FREE_SHIPPING_THRESHOLD = 150
