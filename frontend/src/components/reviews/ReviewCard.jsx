import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { BadgeCheck, CornerDownRight, Flag, Pencil, Reply, Send, ThumbsUp, Trash2 } from 'lucide-react';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import Field from '../ui/Field';
import Stars from '../ui/Stars';
import { ASPECTS } from '../../data/reviewsData';
import { orderDetails } from '../../data/orderDetails';
import { REPLY_LIMITS, validateReply } from '../../utils/reviews';
import { formatDate } from '../../utils/format';

/**
 * Form for writing or editing the seller reply.
 * @param {{ id: string, initialText: string, submitLabel: string, onSubmit: (text: string) => void, onCancel: Function }} props
 */
function ReplyForm({ id, initialText, submitLabel, onSubmit, onCancel }) {
  const [text, setText] = useState(initialText);
  const [touched, setTouched] = useState(false);
  const error = validateReply(text);

  const submit = (event) => {
    event.preventDefault();
    setTouched(true);
    if (error) return;
    onSubmit(text.trim());
  };

  return (
    <form onSubmit={submit} noValidate className="mt-5 space-y-3">
      <Field
        id={`reply-${id}`}
        label="Your public reply"
        as="textarea"
        rows={3}
        value={text}
        onChange={setText}
        onBlur={() => setTouched(true)}
        error={touched ? error : ''}
        maxLength={REPLY_LIMITS.max}
        showCount
        placeholder="Thank the buyer, or explain what you have done to put things right."
        hint="Replies are public and appear under the review."
      />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" icon={Send} disabled={Boolean(error)}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

ReplyForm.propTypes = {
  id: PropTypes.string.isRequired,
  initialText: PropTypes.string.isRequired,
  submitLabel: PropTypes.string.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

/**
 * One buyer review with scores, helpful vote and the seller reply.
 * @param {{
 *  review: { id: string, buyer: string, rating: number, comment: string, date: string, orderId: string, listing: string, aspects: number[], helpful: number, reply: { text: string, date: string }|null },
 *  seller: string,
 *  canReply: boolean,
 *  helped: boolean,
 *  onToggleHelpful: (review: object) => void,
 *  onReply: (review: object, text: string, edited: boolean) => void,
 *  onDeleteReply: (review: object) => void,
 *  onReport: (review: object) => void
 * }} props
 * `canReply` is true only when the signed-in seller is viewing their own reviews. It enables reply, edit, delete and report.
 */
export default function ReviewCard({ review, seller, canReply, helped, onToggleHelpful, onReply, onDeleteReply, onReport }) {
  const [mode, setMode] = useState(null);
  const helpfulCount = review.helpful + (helped ? 1 : 0);
  const linkable = canReply && Boolean(orderDetails[review.orderId]);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex items-start gap-4">
        <Avatar name={review.buyer} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-sm font-semibold text-slate-900">{review.buyer}</p>
            <time dateTime={review.date} className="text-xs tabular-nums text-slate-500">
              {formatDate(review.date)}
            </time>
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
              <BadgeCheck size={16} />
              Verified purchase
            </span>
            <span aria-hidden="true">|</span>
            {linkable ? (
              <Link to={`/orders/${review.orderId}`} className="font-medium text-indigo-600 transition hover:text-indigo-700">
                {review.orderId}
              </Link>
            ) : (
              <span className="tabular-nums">{review.orderId}</span>
            )}
            <span aria-hidden="true">|</span>
            <span>{review.listing}</span>
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Stars value={review.rating} />
        <span className="text-sm font-semibold tabular-nums text-slate-900">{review.rating}.0</span>
      </div>
      <p className="mt-2 text-sm text-slate-700">{review.comment}</p>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4">
        {ASPECTS.map((aspect, index) => (
          <div key={aspect.key}>
            <dt className="text-xs text-slate-500">{aspect.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">{review.aspects[index]} / 5</dd>
          </div>
        ))}
      </dl>

      {review.reply && mode !== 'edit' && (
        <div className="mt-5 rounded-lg bg-slate-50 p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <CornerDownRight size={16} className="shrink-0 text-slate-400" />
              Response from {seller}
            </p>
            <time dateTime={review.reply.date} className="shrink-0 text-xs tabular-nums text-slate-500">
              {formatDate(review.reply.date)}
            </time>
          </div>
          <p className="mt-2 text-sm text-slate-700">{review.reply.text}</p>
          {canReply && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setMode('edit')}>
                Edit reply
              </Button>
              <Button variant="ghost" size="sm" icon={Trash2} onClick={() => onDeleteReply(review)}>
                Delete reply
              </Button>
            </div>
          )}
        </div>
      )}

      {mode === 'edit' && review.reply && (
        <ReplyForm
          id={review.id}
          initialText={review.reply.text}
          submitLabel="Save reply"
          onSubmit={(text) => {
            onReply(review, text, true);
            setMode(null);
          }}
          onCancel={() => setMode(null)}
        />
      )}

      {mode === 'reply' && !review.reply && (
        <ReplyForm
          id={review.id}
          initialText=""
          submitLabel="Post reply"
          onSubmit={(text) => {
            onReply(review, text, false);
            setMode(null);
          }}
          onCancel={() => setMode(null)}
        />
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onToggleHelpful(review)}
          aria-pressed={helped}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            helped ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ThumbsUp size={16} className={helped ? 'fill-indigo-100' : ''} />
          Helpful
          <span className="tabular-nums">({helpfulCount})</span>
        </button>
        {canReply && !review.reply && mode !== 'reply' && (
          <Button variant="secondary" size="sm" icon={Reply} onClick={() => setMode('reply')}>
            Reply
          </Button>
        )}
        {canReply && (
          <Button variant="ghost" size="sm" icon={Flag} onClick={() => onReport(review)}>
            Report
          </Button>
        )}
      </div>
    </article>
  );
}

ReviewCard.propTypes = {
  review: PropTypes.shape({
    id: PropTypes.string.isRequired,
    buyer: PropTypes.string.isRequired,
    rating: PropTypes.number.isRequired,
    comment: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    orderId: PropTypes.string.isRequired,
    listing: PropTypes.string.isRequired,
    aspects: PropTypes.arrayOf(PropTypes.number).isRequired,
    helpful: PropTypes.number.isRequired,
    reply: PropTypes.shape({ text: PropTypes.string.isRequired, date: PropTypes.string.isRequired }),
  }).isRequired,
  seller: PropTypes.string.isRequired,
  canReply: PropTypes.bool.isRequired,
  helped: PropTypes.bool.isRequired,
  onToggleHelpful: PropTypes.func.isRequired,
  onReply: PropTypes.func.isRequired,
  onDeleteReply: PropTypes.func.isRequired,
  onReport: PropTypes.func.isRequired,
};