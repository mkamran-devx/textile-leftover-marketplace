const KEY = 'textilelink.sellerOutbox';

export function readOutbox() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function clearOutbox() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}

/** Queues a notification for the seller's next session. Returns the stored item. */
export function pushSellerNotification(partial) {
  const item = { id: `N-${Date.now()}`, read: false, time: Date.now(), ...partial };
  try {
    localStorage.setItem(KEY, JSON.stringify([item, ...readOutbox()].slice(0, 20)));
  } catch {
    /* storage unavailable */
  }
  return item;
}