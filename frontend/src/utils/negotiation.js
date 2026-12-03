import { formatPKR } from './format';

export const MAX_ROUNDS = 3;
export const MIN_OFFER_RATIO = 0.6;

const FLOOR_RATIO = 0.85;
const ACCEPT_RATIO = 0.92;
const TYPICAL_RATIO = 0.9;

/** Percentage a price sits below the listed price, to one decimal place. */
export function percentOff(listPrice, price) {
  return Math.round(((listPrice - price) / listPrice) * 1000) / 10;
}

export function minimumOffer(listPrice) {
  return Math.ceil(listPrice * MIN_OFFER_RATIO);
}

/** Midpoint between the buyer's last offer and the seller's last counter, or a typical settlement price. */
export function suggestedOffer(listPrice, lastOffer, lastCounter) {
  if (lastOffer && lastCounter) {
    const midpoint = Math.round((lastOffer + lastCounter) / 2);
    return Math.min(lastCounter, Math.max(lastOffer + 1, midpoint));
  }
  return Math.round(listPrice * TYPICAL_RATIO);
}

/** Rough likelihood that an offer settles, based on typical settlement prices for the lot. */
export function acceptanceOutlook(offer, listPrice) {
  const ratio = offer / (listPrice * TYPICAL_RATIO);
  if (ratio >= 1) return { label: 'Very likely', status: 'APPROVED' };
  if (ratio >= 0.94) return { label: 'Likely', status: 'APPROVED' };
  if (ratio >= 0.86) return { label: 'Possible', status: 'PENDING' };
  return { label: 'Unlikely', status: 'REJECTED' };
}

/**
 * Validates an offer price entered as a string. Returns an error message, or '' when valid.
 */
export function validateOffer(value, { listPrice, lastOffer, lastCounter }) {
  if (value === '') return 'Enter the price per meter you want to offer.';
  const price = Number(value);
  if (!Number.isInteger(price) || price <= 0) return 'Enter a whole-number price in PKR.';
  if (price < minimumOffer(listPrice)) {
    return `Offers below ${formatPKR(minimumOffer(listPrice))} per meter are unlikely to be considered.`;
  }
  if (price >= listPrice) {
    return `Offer must be below the listed price of ${formatPKR(listPrice)}. Use Buy Now to pay the listed price.`;
  }
  if (lastOffer && price <= lastOffer) {
    return `Your new offer must be higher than your last offer of ${formatPKR(lastOffer)}.`;
  }
  if (lastCounter && price >= lastCounter) {
    return `That is at or above their counter of ${formatPKR(lastCounter)}. Accept the counter-offer instead.`;
  }
  return '';
}

/**
 * Simulated seller-side AI agent. Accepts strong offers, otherwise counters
 * part of the way toward the listed price, and issues a final offer on the last round.
 */
export function sellerResponse({ offer, listPrice, round }) {
  const floor = Math.round(listPrice * FLOOR_RATIO);
  const accept = Math.round(listPrice * ACCEPT_RATIO);

  if (offer >= accept) {
    return {
      type: 'accepted',
      price: offer,
      note: 'That works for us. Your price is within the range we are happy to sell at.',
    };
  }

  let counter = Math.max(floor, Math.round(offer + (listPrice - offer) * 0.5));
  const final = round >= MAX_ROUNDS;
  if (final) counter = Math.max(floor, Math.min(counter, accept));

  let note = 'I can meet you part of the way. This reflects the grade and the quantity you asked for.';
  if (final) {
    note = 'This is the best price I can offer on this quantity, and it is a final offer.';
  } else if (offer / listPrice < 0.75) {
    note = 'That is well below what this lot has been trading at. I can move closer, but not that far.';
  }

  return { type: 'counter', price: counter, note, final };
}