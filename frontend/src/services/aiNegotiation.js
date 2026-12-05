import { sellerResponse } from '../utils/aiNegotiator';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TIMEOUT_MS = 8000;
const MIN_DELAY_MS = 1200;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function callBackend(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${API_BASE}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data || typeof data.reply !== 'string' || !data.decision) throw new Error('Unexpected response');
    return data;
  } finally {
    clearTimeout(timer);
  }
}

function localOrder(listing, qty, unitPrice) {
  return {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    listingId: listing.id,
    listingTitle: listing.title,
    seller: listing.seller,
    qty,
    unit: 'meters',
    unitPrice,
    total: unitPrice * qty,
    status: 'PENDING',
  };
}

/**
 * Asks the seller's AI agent to respond to an offer.
 * Tries the Express/Groq endpoint first and falls back to local rules, so it always resolves.
 * Returns { source: 'groq'|'template'|'local', type: 'accepted'|'counter', price, note, final, order }.
 */
export async function requestAiReply({ listing, offer, qty, round }) {
  const payload = {
    listingId: listing.id,
    message: `I would like to offer PKR ${offer} per meter for ${qty} meters.`,
    offer,
    qty,
    round,
  };

  const [remote] = await Promise.all([callBackend(payload).catch(() => null), wait(MIN_DELAY_MS)]);

  if (remote) {
    return {
      source: remote.source || 'groq',
      type: remote.decision,
      price: remote.price,
      note: remote.reply,
      final: Boolean(remote.final),
      order: remote.order || null,
    };
  }

  const local = sellerResponse({ offer, listPrice: listing.price, round });
  return {
    source: 'local',
    ...local,
    order: local.type === 'accepted' ? localOrder(listing, qty, local.price) : null,
  };
}