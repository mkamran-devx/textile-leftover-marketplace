const BAND = 0.05;
const COUNTER_STEPS = [0.98, 0.965, 0.95];

/** Same rules as backend/src/services/negotiator.js. */
export function decide({ offer, listPrice, round }) {
  const floor = Math.ceil(listPrice * (1 - BAND));
  const step = Math.min(Math.max(round, 1), COUNTER_STEPS.length);

  if (offer >= floor) {
    return { type: 'accepted', price: Math.min(offer, listPrice), final: true };
  }
  const price = Math.max(floor, Math.round(listPrice * COUNTER_STEPS[step - 1]));
  return { type: 'counter', price, final: step >= COUNTER_STEPS.length };
}

const REPLIES = {
  accepted: [
    (p) => `That works for us. PKR ${p} per meter it is. Place the order and we will start preparing the rolls.`,
    (p) => `Good, we have a deal at PKR ${p} per meter. Go ahead and place the order and I will reserve the stock.`,
    (p) => `Agreed at PKR ${p} per meter. Thank you for ordering this quantity.`,
  ],
  counter: [
    (p) => `I appreciate the offer, but I cannot go that low on this grade. The best I can do is PKR ${p} per meter.`,
    (p) => `That is a bit below what this lot is worth to us. I can meet you at PKR ${p} per meter.`,
    (p) => `Thanks for the offer. Considering the quality, PKR ${p} per meter is where I can come to.`,
  ],
  final: [
    (p) => `This is the best I can do on this lot: PKR ${p} per meter, and it is a final offer.`,
    (p) => `I cannot move further than PKR ${p} per meter. Please treat that as my final offer.`,
  ],
};

/**
 * Drop-in replacement for the old sellerResponse: returns { type, price, note, final }.
 */
export function sellerResponse({ offer, listPrice, round }) {
  const decision = decide({ offer, listPrice, round });
  const pool = decision.type === 'accepted' ? REPLIES.accepted : decision.final ? REPLIES.final : REPLIES.counter;
  return { ...decision, note: pool[(offer + round) % pool.length](decision.price) };
}