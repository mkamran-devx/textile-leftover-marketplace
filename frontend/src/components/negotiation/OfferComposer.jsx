import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Send, Sparkles } from 'lucide-react';
import Button from '../ui/Button';
import { formatNumber, formatPKR } from '../../utils/format';
import { validateOffer } from '../../utils/negotiation';
import { MIN_ORDER, validateQty } from '../../utils/order';

const QUICK_DISCOUNTS = [5, 8, 10];

/**
 * Form for sending a new price offer.
 * @param {{
 *  listing: { price: number, qty: number, unit: string },
 *  qtyDefault: number,
 *  lastOffer: number,
 *  lastCounter: number,
 *  suggested: number,
 *  waiting: boolean,
 *  onSend: (offer: { price: number, qty: number }) => void
 * }} props
 */
export default function OfferComposer({ listing, qtyDefault, lastOffer, lastCounter, suggested, waiting, onSend }) {
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState(String(qtyDefault));
  const [touched, setTouched] = useState({ price: false, qty: false });

  const context = { listPrice: listing.price, lastOffer, lastCounter };
  const priceError = validateOffer(price, context);
  const qtyError = validateQty(qty, listing.qty);
  const isValid = !priceError && !qtyError;
  const total = isValid ? Number(price) * Number(qty) : 0;

  const quickPrices = useMemo(
    () =>
      QUICK_DISCOUNTS.map((pct) => ({ pct, value: Math.round(listing.price * (1 - pct / 100)) })).filter(
        ({ value }) => !validateOffer(String(value), { listPrice: listing.price, lastOffer, lastCounter })
      ),
    [listing.price, lastOffer, lastCounter]
  );

  const showPriceError = touched.price && priceError;
  const showQtyError = touched.qty && qtyError;

  const submit = (event) => {
    event.preventDefault();
    setTouched({ price: true, qty: true });
    if (!isValid || waiting) return;
    onSend({ price: Number(price), qty: Number(qty) });
    setPrice('');
    setTouched({ price: false, qty: false });
  };

  const choose = (value) => {
    setPrice(String(value));
    setTouched((t) => ({ ...t, price: true }));
  };

  return (
    <form onSubmit={submit} noValidate className="border-t border-slate-200 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="offer-price" className="mb-1.5 block text-sm font-medium text-slate-700">
            Your offer (PKR per meter)
          </label>
          <input
            id="offer-price"
            type="number"
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, price: true }))}
            placeholder={`Below ${formatPKR(listing.price)}`}
            disabled={waiting}
            aria-invalid={Boolean(showPriceError)}
            aria-describedby={showPriceError ? 'offer-price-error' : undefined}
            className={`w-full rounded-lg border px-3 py-2.5 text-sm tabular-nums text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 disabled:bg-slate-50 disabled:text-slate-400 ${
              showPriceError ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-indigo-500'
            }`}
          />
          {showPriceError && (
            <p id="offer-price-error" className="mt-1.5 text-xs text-rose-600">
              {priceError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="offer-qty" className="mb-1.5 block text-sm font-medium text-slate-700">
            Quantity ({listing.unit})
          </label>
          <input
            id="offer-qty"
            type="number"
            inputMode="numeric"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, qty: true }))}
            placeholder={`Minimum ${MIN_ORDER}`}
            disabled={waiting}
            aria-invalid={Boolean(showQtyError)}
            aria-describedby={showQtyError ? 'offer-qty-error' : undefined}
            className={`w-full rounded-lg border px-3 py-2.5 text-sm tabular-nums text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 disabled:bg-slate-50 disabled:text-slate-400 ${
              showQtyError ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-indigo-500'
            }`}
          />
          {showQtyError && (
            <p id="offer-qty-error" className="mt-1.5 text-xs text-rose-600">
              {qtyError}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => choose(suggested)}
          disabled={waiting}
          className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold tabular-nums text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles size={16} />
          Suggested {formatPKR(suggested)}
        </button>
        {quickPrices.map(({ pct, value }) => (
          <button
            key={pct}
            type="button"
            onClick={() => choose(value)}
            disabled={waiting}
            aria-pressed={Number(price) === value}
            className={`rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 ${
              Number(price) === value
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {pct}% off, {formatPKR(value)}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Offer total:{' '}
          <span className="font-semibold tabular-nums text-slate-900">
            {total ? `${formatPKR(total)} for ${formatNumber(qty)} ${listing.unit}` : '--'}
          </span>
        </p>
        <Button type="submit" icon={Send} iconPosition="right" loading={waiting} disabled={!isValid}>
          {waiting ? 'Waiting for seller' : 'Send offer'}
        </Button>
      </div>
    </form>
  );
}

OfferComposer.propTypes = {
  listing: PropTypes.shape({
    price: PropTypes.number.isRequired,
    qty: PropTypes.number.isRequired,
    unit: PropTypes.string.isRequired,
  }).isRequired,
  qtyDefault: PropTypes.number.isRequired,
  lastOffer: PropTypes.number.isRequired,
  lastCounter: PropTypes.number.isRequired,
  suggested: PropTypes.number.isRequired,
  waiting: PropTypes.bool.isRequired,
  onSend: PropTypes.func.isRequired,
};