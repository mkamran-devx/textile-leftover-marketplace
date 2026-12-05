const { findListing, createOrder } = require('../data/negotiationStore');
const { decide, templateReply, buildMessages, isSafeReply } = require('../services/negotiator');

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
const GROQ_TIMEOUT_MS = 6000;

async function askGroq(messages) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);
  try {
    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({ model: MODEL, messages, temperature: 0.7, max_tokens: 160 }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Groq responded ${response.status}`);
    const data = await response.json();
    return (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
  } finally {
    clearTimeout(timer);
  }
}

exports.chat = async (req, res) => {
  const { message, listingId, offer, qty, round } = req.body || {};

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'A message is required.' });
  }
  const listing = findListing(listingId);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });

  const offerNum = Number(offer);
  const qtyNum = Number(qty);
  const roundNum = Number.isInteger(Number(round)) ? Number(round) : 1;

  if (!Number.isFinite(offerNum) || offerNum <= 0 || offerNum > 1000000) {
    return res.status(400).json({ error: 'A valid offer price is required.' });
  }
  if (!Number.isInteger(qtyNum) || qtyNum < 1 || qtyNum > listing.qty) {
    return res.status(400).json({ error: `Quantity must be between 1 and ${listing.qty}.` });
  }

  const decision = decide({ offer: offerNum, ask: listing.askingPrice, round: roundNum });
  const ctx = { listing, decision, offer: offerNum, qty: qtyNum, message, round: roundNum };

  let reply;
  let source = 'groq';
  try {
    if (!process.env.GROQ_API_KEY) throw new Error('GROQ_API_KEY is not set');
    const text = await askGroq(buildMessages(ctx));
    if (!isSafeReply(text, ctx)) throw new Error('Reply failed safety check');
    reply = text;
  } catch (error) {
    console.warn('[ai-chat] using template reply:', error.message);
    reply = templateReply(decision, ctx);
    source = 'template';
  }

  const order = decision.type === 'accepted' ? createOrder({ listing, qty: qtyNum, unitPrice: decision.price }) : null;

  return res.json({
    decision: decision.type,
    price: decision.price,
    final: decision.final,
    reply,
    source,
    order,
  });
};