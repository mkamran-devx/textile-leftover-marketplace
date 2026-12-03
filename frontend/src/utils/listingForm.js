import { LIMITS } from '../data/listingForm';
import { formatNumber, formatPKR } from './format';
import { MIN_ORDER } from './order';

const toNumber = (value) => (String(value).trim() === '' ? NaN : Number(value));
const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

function numberError(value, { label, min, max, integer = false, fmt = formatNumber }) {
  const n = toNumber(value);
  if (Number.isNaN(n)) return `Enter the ${label}.`;
  if (integer && !Number.isInteger(n)) return `${capitalise(label)} must be a whole number.`;
  if (n < min) return `${capitalise(label)} must be at least ${fmt(min)}.`;
  if (n > max) return `${capitalise(label)} cannot be more than ${fmt(max)}.`;
  return '';
}

/**
 * Validates the create-listing form. Returns an object with one key per field;
 * an empty string means the field is valid.
 */
export function validateListing(values, imageCount) {
  const title = values.title.trim();
  const description = values.description.trim();
  const qty = toNumber(values.qty);
  const price = toNumber(values.price);

  const errors = {
    title: '',
    fabricType: values.fabricType ? '' : 'Choose a fabric type.',
    grade: values.grade ? '' : 'Choose a quality grade.',
    format: values.format ? '' : 'Choose how the stock is supplied.',
    surplusReason: values.surplusReason ? '' : 'Tell buyers why this stock is surplus.',
    composition:
      values.composition.trim().length >= 3 ? '' : 'Enter the fibre composition, for example 100% combed cotton.',
    width: numberError(values.width, { label: 'fabric width', min: 20, max: 120, fmt: (n) => `${n} inches` }),
    weight: numberError(values.weight, { label: 'fabric weight', min: 20, max: 800, fmt: (n) => `${n} GSM` }),
    color: values.color.trim().length >= 2 ? '' : 'Enter the colour or shade range.',
    qty: numberError(values.qty, {
      label: 'quantity',
      min: MIN_ORDER,
      max: 100000,
      integer: true,
      fmt: (n) => `${formatNumber(n)} meters`,
    }),
    minOrder: numberError(values.minOrder, {
      label: 'minimum order',
      min: MIN_ORDER,
      max: 100000,
      integer: true,
      fmt: (n) => `${formatNumber(n)} meters`,
    }),
    price: numberError(values.price, { label: 'price', min: 1, max: 10000, integer: true, fmt: formatPKR }),
    floorPrice: '',
    city: values.city ? '' : 'Choose the city the stock ships from.',
    description: '',
    images: imageCount >= 1 ? '' : 'Add at least one photo of the fabric.',
  };

  if (!title) errors.title = 'Enter a title buyers will recognise.';
  else if (title.length < LIMITS.title.min) errors.title = `Use at least ${LIMITS.title.min} characters.`;
  else if (title.length > LIMITS.title.max) errors.title = `Keep the title under ${LIMITS.title.max} characters.`;

  if (!errors.minOrder && !Number.isNaN(qty) && toNumber(values.minOrder) > qty) {
    errors.minOrder = `Minimum order cannot exceed the ${formatNumber(qty)} meters you are listing.`;
  }

  if (values.allowNegotiation) {
    errors.floorPrice = numberError(values.floorPrice, {
      label: 'floor price',
      min: 1,
      max: 10000,
      integer: true,
      fmt: formatPKR,
    });
    if (!errors.floorPrice && !Number.isNaN(price) && toNumber(values.floorPrice) > price) {
      errors.floorPrice = `Your floor cannot be above the listed price of ${formatPKR(price)}.`;
    }
  }

  if (description.length < LIMITS.description.min) {
    errors.description = `Write at least ${LIMITS.description.min} characters so buyers know what they are getting.`;
  } else if (description.length > LIMITS.description.max) {
    errors.description = `Keep the description under ${LIMITS.description.max} characters.`;
  }

  return errors;
}