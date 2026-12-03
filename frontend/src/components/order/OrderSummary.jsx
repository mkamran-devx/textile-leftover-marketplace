import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { formatDate, formatNumber, formatPKR } from '../../utils/format';

/**
 * Line item and totals for an order.
 * @param {{
 *  order: { id: string, listing: string, qty: number, unit: string, total: number, date: string },
 *  listing: { id: number, fabricType: string, grade: string, image: string } | null,
 *  unitPrice: number
 * }} props
 */
export default function OrderSummary({ order, listing, unitPrice }) {
  return (
    <section aria-label="Order items" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Order items</h2>
        <span className="text-sm text-slate-500">Placed {formatDate(order.date)}</span>
      </div>

      <div className="mt-5 flex items-center gap-4 rounded-lg border border-slate-200 p-4">
        <span
          className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 bg-slate-100"
          style={listing ? { background: listing.image } : undefined}
        />
        <div className="min-w-0 flex-1">
          {listing ? (
            <Link
              to={`/listings/${listing.id}`}
              className="block truncate text-sm font-semibold text-slate-900 transition hover:text-indigo-600"
            >
              {order.listing}
            </Link>
          ) : (
            <p className="truncate text-sm font-semibold text-slate-900">{order.listing}</p>
          )}
          <p className="mt-0.5 text-sm text-slate-500">
            {listing ? `${listing.fabricType}, Grade ${listing.grade}` : 'Surplus fabric'}
          </p>
          <p className="mt-1 text-sm tabular-nums text-slate-700">
            {formatNumber(order.qty)} {order.unit} x {formatPKR(unitPrice)}
          </p>
        </div>
        <p className="hidden text-sm font-semibold tabular-nums text-slate-900 sm:block">{formatPKR(order.total)}</p>
      </div>

      <dl className="mt-5 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <dt className="text-slate-500">Subtotal</dt>
          <dd className="tabular-nums text-slate-700">{formatPKR(order.total)}</dd>
        </div>
        <div className="flex items-center justify-between text-sm">
          <dt className="text-slate-500">Delivery</dt>
          <dd className="text-slate-700">Arranged by seller</dd>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <dt className="text-sm font-semibold text-slate-900">Order total</dt>
          <dd className="text-2xl font-bold tabular-nums text-slate-900">{formatPKR(order.total)}</dd>
        </div>
      </dl>
    </section>
  );
}

OrderSummary.propTypes = {
  order: PropTypes.shape({
    id: PropTypes.string.isRequired,
    listing: PropTypes.string.isRequired,
    qty: PropTypes.number.isRequired,
    unit: PropTypes.string.isRequired,
    total: PropTypes.number.isRequired,
    date: PropTypes.string.isRequired,
  }).isRequired,
  listing: PropTypes.shape({
    id: PropTypes.number.isRequired,
    fabricType: PropTypes.string.isRequired,
    grade: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
  }),
  unitPrice: PropTypes.number.isRequired,
};