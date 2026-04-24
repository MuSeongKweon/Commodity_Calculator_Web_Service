export function isValidPrice(price: string): boolean {
  if (price.trim() === '') return false;
  if (Number.isNaN(Number(price))) return false;
  if (price === '0') return true;
  if (price.startsWith('0.')) return true;
  return !price.startsWith('0');
}

export function isValidQuantity(quantity: string): boolean {
  if (quantity.trim() === '') return false;
  if (!/^\d+$/.test(quantity)) return false;
  if (quantity === '0') return true;
  return !quantity.startsWith('0');
}
