/**
 * Builds the reducer state for an order from its stored details.
 */
export function createInitialState(details, status) {
  return {
    status,
    events: details.events,
    shipment: details.shipment,
    review: details.review,
    cancelReason: details.cancelReason || '',
  };
}

/**
 * Order lifecycle reducer. Every action carries a `time` ISO string supplied by the caller.
 * Actions: CONFIRM, DISPATCH { courier, trackingNo, eta }, DELIVER { by }, REVIEW { rating, comment }, CANCEL { by, reason }.
 */
export function orderReducer(state, action) {
  const log = (status, note) => [...state.events, { status, time: action.time, note }];

  switch (action.type) {
    case 'CONFIRM':
      return {
        ...state,
        status: 'CONFIRMED',
        events: log('CONFIRMED', 'Seller confirmed the order and reserved the stock.'),
      };
    case 'DISPATCH':
      return {
        ...state,
        status: 'DISPATCHED',
        shipment: { courier: action.courier, trackingNo: action.trackingNo, eta: action.eta },
        events: log('DISPATCHED', `Handed to ${action.courier}. Tracking number ${action.trackingNo}.`),
      };
    case 'DELIVER':
      return {
        ...state,
        status: 'DELIVERED',
        events: log(
          'DELIVERED',
          action.by === 'buyer' ? 'Buyer confirmed receipt of the goods.' : 'Seller marked the order as delivered.'
        ),
      };
    case 'REVIEW':
      return {
        ...state,
        status: 'COMPLETED',
        review: { rating: action.rating, comment: action.comment },
        events: log('COMPLETED', `Buyer left a ${action.rating} star review.`),
      };
    case 'CANCEL':
      return {
        ...state,
        status: 'CANCELLED',
        cancelReason: action.reason,
        events: log('CANCELLED', `Cancelled by the ${action.by}. Reason: ${action.reason.toLowerCase()}.`),
      };
    default:
      return state;
  }
}

/**
 * Describes how far a delivery date is from today.
 * Returns { text, tone } where tone is 'late' | 'soon' | 'ok'.
 */
export function describeEta(eta) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${eta}T00:00:00`);
  const days = Math.round((target - today) / 86400000);

  if (days < 0) {
    const late = Math.abs(days);
    return { text: `${late} ${late === 1 ? 'day' : 'days'} overdue`, tone: 'late' };
  }
  if (days === 0) return { text: 'Arriving today', tone: 'soon' };
  if (days === 1) return { text: 'Arriving tomorrow', tone: 'soon' };
  return { text: `Arriving in ${days} days`, tone: 'ok' };
}