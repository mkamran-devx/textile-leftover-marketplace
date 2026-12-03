import { formatNumber } from './format';

export const MIN_ORDER = 10;

/**
 * Validates an order quantity entered as a string.
 * Returns an error message, or an empty string when the quantity is valid.
 */
export function validateQty(value, max) {
  if (value === '') return 'Enter the quantity you want to buy.';
  const number = Number(value);
  if (!Number.isInteger(number)) return 'Quantity must be a whole number of meters.';
  if (number < MIN_ORDER) return `Minimum order is ${MIN_ORDER} meters.`;
  if (number > max) return `Only ${formatNumber(max)} meters are available.`;
  return '';
}