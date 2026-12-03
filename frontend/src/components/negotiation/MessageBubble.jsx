import PropTypes from 'prop-types';
import { Bot, CheckCircle2, Info, Sparkles, XCircle } from 'lucide-react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatNumber, formatPKR, formatTime } from '../../utils/format';
import { percentOff } from '../../utils/negotiation';

function belowListed(listPrice, price) {
  const off = percentOff(listPrice, price);
  return off > 0 ? `${off}% below listed price` : 'At listed price';
}

/**
 * Animated indicator shown while the seller's AI agent prepares a reply.
 * @param {{ seller: string, initials: string }} props
 */
export function TypingIndicator({ seller, initials }) {
  return (
    <div className="flex items-end gap-3" role="status" aria-label={`${seller} is responding`}>
      <Avatar initials={initials} name={seller} size="sm" />
      <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
      </div>
    </div>
  );
}

TypingIndicator.propTypes = {
  seller: PropTypes.string.isRequired,
  initials: PropTypes.string.isRequired,
};

/**
 * One entry in the negotiation thread: system notice, assistant insight, offer, counter-offer, or outcome.
 * @param {{
 *  message: { id: number, kind: 'system'|'ai'|'offer'|'counter'|'accepted'|'rejected', from?: 'buyer'|'seller', price?: number, qty?: number, note?: string, text?: string, final?: boolean, time: number },
 *  listing: { price: number, seller: string, unit: string },
 *  sellerInitials: string,
 *  actionable: boolean,
 *  onAccept: Function,
 *  onReject: Function
 * }} props
 * `actionable` is true only for the latest counter-offer that is awaiting the buyer's decision.
 */
export default function MessageBubble({ message, listing, sellerInitials, actionable, onAccept, onReject }) {
  const { kind } = message;

  if (kind === 'system') {
    return (
      <div className="flex justify-center">
        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          <Info size={16} className="shrink-0" />
          <span className="truncate">{message.text}</span>
        </span>
      </div>
    );
  }

  if (kind === 'ai') {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 ring-1 ring-indigo-100">
          <Sparkles size={16} />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-700">Assistant insight</p>
          <p className="mt-1 text-sm text-slate-700">{message.text}</p>
        </div>
      </div>
    );
  }

  if (kind === 'offer') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-md">
          <div className="rounded-2xl rounded-br-md bg-indigo-600 px-4 py-3 text-white shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200">Your offer</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {formatPKR(message.price)}
              <span className="ml-1 text-sm font-medium text-indigo-200">/ m</span>
            </p>
            <p className="mt-1 text-sm tabular-nums text-indigo-100">
              {formatNumber(message.qty)} {listing.unit}, {formatPKR(message.price * message.qty)} total
            </p>
            <p className="mt-2 text-xs text-indigo-200">{belowListed(listing.price, message.price)}</p>
          </div>
          <p className="mt-1 pr-1 text-right text-xs text-slate-500">You, {formatTime(message.time)}</p>
        </div>
      </div>
    );
  }

  if (kind === 'counter') {
    return (
      <div className="flex items-end gap-3">
        <Avatar initials={sellerInitials} name={listing.seller} size="sm" />
        <div className="max-w-[85%] sm:max-w-md">
          <div className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Counter-offer</p>
              {message.final && <Badge status="PENDING" label="Final offer" />}
            </div>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
              {formatPKR(message.price)}
              <span className="ml-1 text-sm font-medium text-slate-500">/ m</span>
            </p>
            <p className="mt-1 text-sm tabular-nums text-slate-500">
              {formatNumber(message.qty)} {listing.unit}, {formatPKR(message.price * message.qty)} total
            </p>
            <p className="mt-3 text-sm text-slate-700">{message.note}</p>
            <p className="mt-2 text-xs text-slate-500">{belowListed(listing.price, message.price)}</p>

            {actionable && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <div className="grid grid-cols-2 gap-2">
                  <Button size="sm" icon={CheckCircle2} onClick={onAccept}>
                    Accept
                  </Button>
                  <Button size="sm" variant="secondary" icon={XCircle} onClick={onReject}>
                    Decline
                  </Button>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {message.final
                    ? 'This is a final offer. Accept it, or decline to end the negotiation.'
                    : 'Or send a new offer below.'}
                </p>
              </div>
            )}
          </div>
          <p className="mt-1 flex items-center gap-1 pl-1 text-xs text-slate-500">
            <Bot size={16} />
            {listing.seller} AI agent, {formatTime(message.time)}
          </p>
        </div>
      </div>
    );
  }

  if (kind === 'accepted') {
    const bySeller = message.from === 'seller';
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 size={24} className="shrink-0 text-emerald-600" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-emerald-900">
              {bySeller ? `${listing.seller} accepted your offer` : 'You accepted the counter-offer'}
            </p>
            <p className="mt-1 text-sm tabular-nums text-emerald-800">
              {formatPKR(message.price)} per meter for {formatNumber(message.qty)} {listing.unit},{' '}
              {formatPKR(message.price * message.qty)} in total
            </p>
            {message.note && <p className="mt-1 text-sm text-emerald-800">{message.note}</p>}
            <p className="mt-2 text-xs text-emerald-700">{formatTime(message.time)}</p>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'rejected') {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
        <div className="flex items-start gap-3">
          <XCircle size={24} className="shrink-0 text-rose-600" />
          <div>
            <p className="text-sm font-semibold text-rose-900">You declined the offer</p>
            <p className="mt-1 text-sm text-rose-800">The negotiation has been closed and no stock was reserved.</p>
            <p className="mt-2 text-xs text-rose-700">{formatTime(message.time)}</p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

MessageBubble.propTypes = {
  message: PropTypes.shape({
    id: PropTypes.number.isRequired,
    kind: PropTypes.oneOf(['system', 'ai', 'offer', 'counter', 'accepted', 'rejected']).isRequired,
    from: PropTypes.oneOf(['buyer', 'seller']),
    price: PropTypes.number,
    qty: PropTypes.number,
    note: PropTypes.string,
    text: PropTypes.string,
    final: PropTypes.bool,
    time: PropTypes.number.isRequired,
  }).isRequired,
  listing: PropTypes.shape({
    price: PropTypes.number.isRequired,
    seller: PropTypes.string.isRequired,
    unit: PropTypes.string.isRequired,
  }).isRequired,
  sellerInitials: PropTypes.string.isRequired,
  actionable: PropTypes.bool.isRequired,
  onAccept: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
};