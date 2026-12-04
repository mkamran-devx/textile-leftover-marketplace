import { ASPECTS } from '../data/reviewsData';

export const PAGE_SIZE = 5;
export const REPLY_LIMITS = { min: 10, max: 300 };

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'highest', label: 'Highest rated' },
  { value: 'lowest', label: 'Lowest rated' },
  { value: 'helpful', label: 'Most helpful' },
];

const SORTERS = {
  newest: (a, b) => b.date.localeCompare(a.date),
  oldest: (a, b) => a.date.localeCompare(b.date),
  highest: (a, b) => b.rating - a.rating || b.date.localeCompare(a.date),
  lowest: (a, b) => a.rating - b.rating || b.date.localeCompare(a.date),
  helpful: (a, b) => b.helpful - a.helpful || b.date.localeCompare(a.date),
};

export function sortReviews(list, key) {
  return [...list].sort(SORTERS[key] || SORTERS.newest);
}

export function formatAverage(value) {
  return value.toFixed(1);
}

/**
 * Aggregates a list of reviews into the numbers shown on the page.
 * Returns { count, average, distribution, aspects, recommendPct, replyPct, unanswered }.
 */
export function summarize(reviews) {
  const count = reviews.length;
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const aspectTotals = ASPECTS.map(() => 0);
  let sum = 0;
  let replied = 0;
  let positive = 0;

  reviews.forEach((review) => {
    distribution[review.rating] += 1;
    sum += review.rating;
    if (review.reply) replied += 1;
    if (review.rating >= 4) positive += 1;
    review.aspects.forEach((value, index) => {
      aspectTotals[index] += value;
    });
  });

  return {
    count,
    average: count ? sum / count : 0,
    distribution,
    aspects: ASPECTS.map((aspect, index) => ({
      key: aspect.key,
      label: aspect.label,
      average: count ? aspectTotals[index] / count : 0,
    })),
    recommendPct: count ? Math.round((positive / count) * 100) : 0,
    replyPct: count ? Math.round((replied / count) * 100) : 0,
    unanswered: count - replied,
  };
}

/** Returns an error message for a seller reply, or '' when it is valid. */
export function validateReply(text) {
  const trimmed = text.trim();
  if (!trimmed) return 'Write a reply before posting.';
  if (trimmed.length < REPLY_LIMITS.min) return `Use at least ${REPLY_LIMITS.min} characters.`;
  if (trimmed.length > REPLY_LIMITS.max) return `Keep the reply under ${REPLY_LIMITS.max} characters.`;
  return '';
}

/**
 * Reviews reducer.
 * Actions: REPLY { id, text, date }, DELETE_REPLY { id }.
 */
export function reviewsReducer(state, action) {
  switch (action.type) {
    case 'REPLY':
      return state.map((review) =>
        review.id === action.id ? { ...review, reply: { text: action.text, date: action.date } } : review
      );
    case 'DELETE_REPLY':
      return state.map((review) => (review.id === action.id ? { ...review, reply: null } : review));
    default:
      return state;
  }
}