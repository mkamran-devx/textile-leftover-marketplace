import PropTypes from 'prop-types';
import { CheckCircle2, ClipboardList, PackageCheck, Star, Truck, XCircle } from 'lucide-react';
import { formatDateTime } from '../../utils/format';

const STEPS = [
  { key: 'PENDING', label: 'Order placed', icon: ClipboardList, hint: 'The buyer places the order.' },
  { key: 'CONFIRMED', label: 'Confirmed', icon: CheckCircle2, hint: 'The seller confirms and the stock is reserved.' },
  { key: 'DISPATCHED', label: 'Dispatched', icon: Truck, hint: 'The goods are handed to a courier.' },
  { key: 'DELIVERED', label: 'Delivered', icon: PackageCheck, hint: 'The buyer receives the goods.' },
  { key: 'COMPLETED', label: 'Reviewed and closed', icon: Star, hint: 'The buyer rates the seller and the fabric.' },
];

const CIRCLE = {
  done: 'bg-emerald-600 text-white',
  next: 'bg-indigo-50 text-indigo-600 ring-2 ring-indigo-600',
  upcoming: 'bg-slate-100 text-slate-400',
  cancelled: 'bg-rose-600 text-white',
};

function buildItems(events, status) {
  const latest = {};
  events.forEach((event) => {
    latest[event.status] = event;
  });
  const cancelled = status === 'CANCELLED';
  const items = [];
  let nextMarked = false;

  STEPS.forEach((step) => {
    const event = latest[step.key];
    if (event) {
      items.push({ ...step, state: 'done', event });
    } else if (!cancelled) {
      items.push({ ...step, state: nextMarked ? 'upcoming' : 'next' });
      nextMarked = true;
    }
  });

  if (cancelled) {
    items.push({ key: 'CANCELLED', label: 'Cancelled', icon: XCircle, state: 'cancelled', event: latest.CANCELLED });
  }
  return items;
}

function connectorClass(item, following) {
  if (item.state !== 'done' || !following) return 'bg-slate-200';
  if (following.state === 'done') return 'bg-emerald-600';
  if (following.state === 'cancelled') return 'bg-rose-300';
  return 'bg-slate-200';
}

/**
 * Vertical order status timeline built from the order's event log.
 * @param {{ events: Array<{ status: string, time: string, note: string }>, status: string }} props
 */
export default function OrderTimeline({ events, status }) {
  const items = buildItems(events, status);

  return (
    <ol aria-label="Order status timeline">
      {items.map((item, index) => {
        const Icon = item.icon;
        const isLast = index === items.length - 1;
        const done = item.state === 'done' || item.state === 'cancelled';

        return (
          <li
            key={item.key}
            aria-current={item.state === 'next' ? 'step' : undefined}
            className={`relative flex gap-4 ${isLast ? '' : 'pb-8'}`}
          >
            {!isLast && (
              <span
                aria-hidden="true"
                className={`absolute bottom-0 left-[17px] top-9 w-0.5 ${connectorClass(item, items[index + 1])}`}
              />
            )}
            <span
              className={`relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${CIRCLE[item.state]}`}
            >
              <Icon size={20} />
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p
                  className={`text-sm font-semibold ${
                    item.state === 'upcoming' ? 'text-slate-500' : item.state === 'cancelled' ? 'text-rose-700' : 'text-slate-900'
                  }`}
                >
                  {item.label}
                  {item.state === 'next' && (
                    <span className="ml-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">Up next</span>
                  )}
                </p>
                {done && item.event && (
                  <time dateTime={item.event.time} className="text-xs tabular-nums text-slate-500">
                    {formatDateTime(item.event.time)}
                  </time>
                )}
              </div>
              <p className="mt-0.5 text-sm text-slate-500">{done && item.event ? item.event.note : item.hint}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

OrderTimeline.propTypes = {
  events: PropTypes.arrayOf(
    PropTypes.shape({
      status: PropTypes.string.isRequired,
      time: PropTypes.string.isRequired,
      note: PropTypes.string.isRequired,
    })
  ).isRequired,
  status: PropTypes.string.isRequired,
};