import PropTypes from 'prop-types';
import { MAX_ROUNDS } from '../../utils/negotiation';
import { formatNumber, formatPKR } from '../../utils/format';

/**
 * Sidebar summary of the current deal terms and round progress.
 * @param {{
 *  listing: { price: number, unit: string },
 *  current: { price: number, qty: number },
 *  latestOffer: { price: number },
 *  latestCounter: { price: number },
 *  awaitingBuyer: boolean,
 *  thinking: boolean,
 *  agreed: boolean,
 *  round: number
 * }} props
 */
export default function DealSummary({ listing, current, latestOffer, latestCounter, awaitingBuyer, thinking, agreed, round }) {
  const total = current.price * current.qty;
  const saving = (listing.price - current.price) * current.qty;

  let counterValue = 'None yet';
  if (thinking) counterValue = 'Responding';
  else if (latestCounter) counterValue = `${formatPKR(latestCounter.price)} / m`;

  const rows = agreed
    ? [
        { label: 'Listed price', value: `${formatPKR(listing.price)} / m` },
        { label: 'Agreed price', value: `${formatPKR(current.price)} / m`, strong: true },
        { label: 'Quantity', value: `${formatNumber(current.qty)} ${listing.unit}` },
      ]
    : [
        { label: 'Listed price', value: `${formatPKR(listing.price)} / m` },
        { label: 'Your latest offer', value: `${formatPKR(latestOffer.price)} / m` },
        { label: "Seller's counter", value: counterValue },
        { label: 'Quantity', value: `${formatNumber(current.qty)} ${listing.unit}` },
      ];

  let totalLabel = 'Total at your offer';
  if (agreed) totalLabel = 'Agreed total';
  else if (awaitingBuyer) totalLabel = 'Total at their counter';

  return (
    <section aria-label="Deal summary" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Deal summary</h2>
        <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Round {Math.min(round, MAX_ROUNDS)} of {MAX_ROUNDS}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5" aria-hidden="true">
        {Array.from({ length: MAX_ROUNDS }).map((_, i) => (
          <span key={i} className={`h-1.5 rounded-full ${i < round ? 'bg-indigo-600' : 'bg-slate-200'}`} />
        ))}
      </div>

      <dl className="mt-5 space-y-3">
        {rows.map(({ label, value, strong }) => (
          <div key={label} className="flex items-baseline justify-between gap-4">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className={`text-sm tabular-nums ${strong ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{totalLabel}</p>
        <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{formatPKR(total)}</p>
        {saving > 0 && (
          <p className="mt-1 text-sm font-semibold tabular-nums text-emerald-600">
            {formatPKR(saving)} below the listed total
          </p>
        )}
      </div>
    </section>
  );
}

DealSummary.propTypes = {
  listing: PropTypes.shape({
    price: PropTypes.number.isRequired,
    unit: PropTypes.string.isRequired,
  }).isRequired,
  current: PropTypes.shape({
    price: PropTypes.number.isRequired,
    qty: PropTypes.number.isRequired,
  }).isRequired,
  latestOffer: PropTypes.shape({ price: PropTypes.number.isRequired }).isRequired,
  latestCounter: PropTypes.shape({ price: PropTypes.number.isRequired }),
  awaitingBuyer: PropTypes.bool.isRequired,
  thinking: PropTypes.bool.isRequired,
  agreed: PropTypes.bool.isRequired,
  round: PropTypes.number.isRequired,
};