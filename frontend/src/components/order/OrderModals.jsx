import { useState } from 'react';
import PropTypes from 'prop-types';
import { Star, Truck, XCircle } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { COURIERS } from '../../data/orderDetails';

const INPUT = 'w-full rounded-lg border px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2';
const RING_OK = 'border-slate-300 focus:ring-indigo-500';
const RING_BAD = 'border-rose-300 focus:ring-rose-500';

const CANCEL_REASONS = {
  seller: ['Stock no longer available', 'Quantity or grade issue', 'Unable to deliver to this city', 'Other'],
  buyer: ['Ordered by mistake', 'Found a better price', 'Need a smaller quantity', 'Other'],
};

const RATING_LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

function todayISO() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs text-rose-600">
      {message}
    </p>
  );
}

FieldError.propTypes = {
  id: PropTypes.string.isRequired,
  message: PropTypes.string,
};

/**
 * Collects courier details when the seller dispatches an order.
 * @param {{ orderId: string, buyer: string, city: string, onClose: Function, onConfirm: (details: { courier: string, trackingNo: string, eta: string }) => void }} props
 */
export function DispatchModal({ orderId, buyer, city, onClose, onConfirm }) {
  const [courier, setCourier] = useState('');
  const [trackingNo, setTrackingNo] = useState('');
  const [eta, setEta] = useState('');
  const [touched, setTouched] = useState({});
  const today = todayISO();

  const errors = {
    courier: courier ? '' : 'Choose a courier.',
    trackingNo:
      trackingNo.trim().length >= 5 ? '' : 'Enter the tracking or vehicle number (at least 5 characters).',
    eta: !eta ? 'Choose the expected delivery date.' : eta < today ? 'The date cannot be in the past.' : '',
  };
  const isValid = !errors.courier && !errors.trackingNo && !errors.eta;
  const show = (key) => touched[key] && errors[key];
  const touch = (key) => setTouched((t) => ({ ...t, [key]: true }));

  const submit = (event) => {
    event.preventDefault();
    setTouched({ courier: true, trackingNo: true, eta: true });
    if (!isValid) return;
    onConfirm({ courier, trackingNo: trackingNo.trim(), eta });
  };

  return (
    <Modal
      title="Dispatch order"
      description={`${orderId} for ${buyer}, delivering to ${city}.`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="dispatch-form" icon={Truck} disabled={!isValid}>
            Mark as dispatched
          </Button>
        </>
      }
    >
      <form id="dispatch-form" onSubmit={submit} noValidate className="space-y-5">
        <div>
          <label htmlFor="dispatch-courier" className="mb-1.5 block text-sm font-medium text-slate-700">
            Courier
          </label>
          <select
            id="dispatch-courier"
            value={courier}
            onChange={(e) => setCourier(e.target.value)}
            onBlur={() => touch('courier')}
            aria-invalid={Boolean(show('courier'))}
            aria-describedby={show('courier') ? 'dispatch-courier-error' : undefined}
            className={`${INPUT} bg-white ${courier ? 'text-slate-900' : 'text-slate-400'} ${show('courier') ? RING_BAD : RING_OK}`}
          >
            <option value="">Choose a courier</option>
            {COURIERS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <FieldError id="dispatch-courier-error" message={show('courier')} />
        </div>

        <div>
          <label htmlFor="dispatch-tracking" className="mb-1.5 block text-sm font-medium text-slate-700">
            Tracking or vehicle number
          </label>
          <input
            id="dispatch-tracking"
            type="text"
            value={trackingNo}
            onChange={(e) => setTrackingNo(e.target.value)}
            onBlur={() => touch('trackingNo')}
            placeholder="e.g. TCS-88210456"
            aria-invalid={Boolean(show('trackingNo'))}
            aria-describedby={show('trackingNo') ? 'dispatch-tracking-error' : undefined}
            className={`${INPUT} ${show('trackingNo') ? RING_BAD : RING_OK}`}
          />
          <FieldError id="dispatch-tracking-error" message={show('trackingNo')} />
        </div>

        <div>
          <label htmlFor="dispatch-eta" className="mb-1.5 block text-sm font-medium text-slate-700">
            Expected delivery date
          </label>
          <input
            id="dispatch-eta"
            type="date"
            min={today}
            value={eta}
            onChange={(e) => setEta(e.target.value)}
            onBlur={() => touch('eta')}
            aria-invalid={Boolean(show('eta'))}
            aria-describedby={show('eta') ? 'dispatch-eta-error' : undefined}
            className={`${INPUT} text-slate-900 ${show('eta') ? RING_BAD : RING_OK}`}
          />
          <FieldError id="dispatch-eta-error" message={show('eta')} />
        </div>
      </form>
    </Modal>
  );
}

DispatchModal.propTypes = {
  orderId: PropTypes.string.isRequired,
  buyer: PropTypes.string.isRequired,
  city: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};

/**
 * Lets the buyer rate the seller after delivery.
 * @param {{ seller: string, onClose: Function, onSubmit: (review: { rating: number, comment: string }) => void }} props
 */
export function ReviewModal({ seller, onClose, onSubmit }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [touched, setTouched] = useState({ rating: false, comment: false });

  const errors = {
    rating: rating > 0 ? '' : 'Choose a star rating.',
    comment: comment.trim().length >= 10 ? '' : 'Write at least 10 characters about your experience.',
  };
  const isValid = !errors.rating && !errors.comment;

  const submit = (event) => {
    event.preventDefault();
    setTouched({ rating: true, comment: true });
    if (!isValid) return;
    onSubmit({ rating, comment: comment.trim() });
  };

  return (
    <Modal
      title="Review this order"
      description={`Your feedback helps other buyers trust ${seller}.`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Not now
          </Button>
          <Button type="submit" form="review-form" icon={Star} disabled={!isValid}>
            Submit review
          </Button>
        </>
      }
    >
      <form id="review-form" onSubmit={submit} noValidate className="space-y-5">
        <div>
          <p id="review-rating-label" className="mb-1.5 text-sm font-medium text-slate-700">
            Overall rating
          </p>
          <div className="flex items-center gap-3">
            <div role="radiogroup" aria-labelledby="review-rating-label" className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
                  onClick={() => {
                    setRating(n);
                    setTouched((t) => ({ ...t, rating: true }));
                  }}
                  className="rounded-md p-1 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <Star size={24} className={n <= rating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'} />
                </button>
              ))}
            </div>
            {rating > 0 && <span className="text-sm font-semibold text-slate-700">{RATING_LABELS[rating - 1]}</span>}
          </div>
          <FieldError id="review-rating-error" message={touched.rating ? errors.rating : ''} />
        </div>

        <div>
          <label htmlFor="review-comment" className="mb-1.5 block text-sm font-medium text-slate-700">
            Your review
          </label>
          <textarea
            id="review-comment"
            rows={4}
            maxLength={300}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, comment: true }))}
            placeholder="How was the fabric quality, packaging and delivery?"
            aria-invalid={Boolean(touched.comment && errors.comment)}
            aria-describedby={touched.comment && errors.comment ? 'review-comment-error' : undefined}
            className={`${INPUT} resize-none text-slate-900 ${touched.comment && errors.comment ? RING_BAD : RING_OK}`}
          />
          <div className="mt-1.5 flex items-start justify-between gap-4">
            <div className="flex-1">
              <FieldError id="review-comment-error" message={touched.comment ? errors.comment : ''} />
            </div>
            <span className="text-xs tabular-nums text-slate-500">{comment.length} / 300</span>
          </div>
        </div>
      </form>
    </Modal>
  );
}

ReviewModal.propTypes = {
  seller: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};

/**
 * Confirms cancellation and collects a reason.
 * @param {{ orderId: string, role: 'seller'|'buyer', onClose: Function, onConfirm: (reason: string) => void }} props
 */
export function CancelModal({ orderId, role, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  const error = reason ? '' : 'Select a reason so the other party understands.';

  const submit = (event) => {
    event.preventDefault();
    setTouched(true);
    if (error) return;
    onConfirm(reason);
  };

  return (
    <Modal
      title={role === 'seller' ? 'Cancel this order?' : 'Cancel your order?'}
      description={`${orderId} will be closed and the reserved stock released back to the listing.`}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Keep order
          </Button>
          <Button type="submit" form="cancel-form" variant="danger" icon={XCircle} disabled={!reason}>
            Cancel order
          </Button>
        </>
      }
    >
      <form id="cancel-form" onSubmit={submit} noValidate>
        <label htmlFor="cancel-reason" className="mb-1.5 block text-sm font-medium text-slate-700">
          Reason for cancelling
        </label>
        <select
          id="cancel-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          onBlur={() => setTouched(true)}
          aria-invalid={Boolean(touched && error)}
          aria-describedby={touched && error ? 'cancel-reason-error' : undefined}
          className={`${INPUT} bg-white ${reason ? 'text-slate-900' : 'text-slate-400'} ${touched && error ? RING_BAD : RING_OK}`}
        >
          <option value="">Choose a reason</option>
          {CANCEL_REASONS[role].map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <FieldError id="cancel-reason-error" message={touched ? error : ''} />
      </form>
    </Modal>
  );
}

CancelModal.propTypes = {
  orderId: PropTypes.string.isRequired,
  role: PropTypes.oneOf(['seller', 'buyer']).isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};