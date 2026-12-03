import { formatTime } from './format';

export const MAX_MESSAGE = 1000;

const sameDay = (a, b) => a.toDateString() === b.toDateString();

function yesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d;
}

export function lastMessage(conversation) {
  return conversation.messages[conversation.messages.length - 1];
}

/** Pinned conversations first, then newest activity first. */
export function sortConversations(list) {
  return [...list].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || lastMessage(b).time - lastMessage(a).time
  );
}

/** Time for today, "Yesterday", otherwise a short date. Used in the conversation list. */
export function formatListTime(timestamp) {
  const date = new Date(timestamp);
  if (sameDay(date, new Date())) return formatTime(timestamp);
  if (sameDay(date, yesterday())) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

function dayLabel(timestamp) {
  const date = new Date(timestamp);
  if (sameDay(date, new Date())) return 'Today';
  if (sameDay(date, yesterday())) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** Splits messages into day groups: Array<{ key, label, items }>. */
export function groupByDay(messages) {
  const groups = [];
  messages.forEach((message) => {
    const key = new Date(message.time).toDateString();
    const current = groups[groups.length - 1];
    if (current && current.key === key) {
      current.items.push(message);
    } else {
      groups.push({ key, label: dayLabel(message.time), items: [message] });
    }
  });
  return groups;
}

/** Short preview line for the conversation list. */
export function previewText(conversation) {
  const last = lastMessage(conversation);
  if (last.kind === 'system') return last.text;
  return last.from === 'buyer' ? `You: ${last.text}` : last.text;
}

/** Canned seller reply used to simulate a live conversation. */
export function pickReply(text) {
  const t = text.toLowerCase();
  if (/(price|discount|rate|best|cheaper)/.test(t)) {
    return 'Thanks for asking. For larger quantities I can come down a little. Would you like to start an AI negotiation so we can agree on a number?';
  }
  if (/(sample|swatch)/.test(t)) {
    return 'Yes, I can courier a swatch card within two days. Please share your delivery address.';
  }
  if (/(deliver|dispatch|ship|when)/.test(t)) {
    return 'Confirmed orders are usually dispatched within 24 hours. Delivery takes 2 to 4 days depending on your city.';
  }
  if (/(available|stock|still)/.test(t)) {
    return 'Yes, the stock is still available. It is reserved for you as soon as I confirm your order.';
  }
  return 'Thanks for your message. I will check this and get back to you shortly.';
}

/**
 * Inbox reducer.
 * Actions: OPEN { id }, SEND { id, msgId, text, time }, RECEIVE { id, msgId, text, time, viewing },
 * ARCHIVE { id }, RESTORE { id }, MARK_UNREAD { id }, TOGGLE_PIN { id }, MARK_ALL_READ.
 */
export function chatReducer(state, action) {
  const patch = (id, change) => state.map((item) => (item.id === id ? change(item) : item));

  switch (action.type) {
    case 'OPEN':
      return patch(action.id, (c) => ({ ...c, unread: 0 }));
    case 'SEND':
      return patch(action.id, (c) => ({
        ...c,
        messages: [...c.messages, { id: action.msgId, kind: 'text', from: 'buyer', text: action.text, time: action.time }],
      }));
    case 'RECEIVE':
      return patch(action.id, (c) => ({
        ...c,
        unread: action.viewing ? 0 : c.unread + 1,
        messages: [...c.messages, { id: action.msgId, kind: 'text', from: 'seller', text: action.text, time: action.time }],
      }));
    case 'ARCHIVE':
      return patch(action.id, (c) => ({ ...c, archived: true, pinned: false }));
    case 'RESTORE':
      return patch(action.id, (c) => ({ ...c, archived: false }));
    case 'MARK_UNREAD':
      return patch(action.id, (c) => ({ ...c, unread: Math.max(1, c.unread) }));
    case 'TOGGLE_PIN':
      return patch(action.id, (c) => ({ ...c, pinned: !c.pinned }));
    case 'MARK_ALL_READ':
      return state.map((c) => ({ ...c, unread: 0 }));
    default:
      return state;
  }
}