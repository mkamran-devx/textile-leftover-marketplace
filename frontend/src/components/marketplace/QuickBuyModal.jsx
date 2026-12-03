import { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { BadgeCheck, ShieldCheck } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { formatNumber, formatPKR } from '../../utils/format';
import { MIN_ORDER, validateQty } from '../../utils/order';

const CITIES = ['Lahore', 'Karachi', 'Faisalabad', 'Multan', 'Sialkot', 'Gujranwala', 'Islamabad', 'Peshawar'];

/**
 * Quick checkout dialog for the Buy Now action.
 * @param {{
 *  listing: { id: number, title: string, qty: number, unit: string, price: number, grade: string, seller: string },
 *  initialQty?: number,
 *  onClose: Function,
 *  onConfirm: (order: { listing: object, qty: number, city: string, total: number }) => void
 * }} props
 */
export default function QuickBuyModal({ listing, initialQty, onClose, onConfirm }) {
  const timer = useRef(null);
  const [qty, setQty] = useState(String(initialQty ?? Math.min(100, listing.qty)));
  const [city, setCity] = useState('');
  const [touched, setTouched] = useState({ qty: false, city: false });
  const [loading, setLoading] = useState(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const qtyError = validateQty(qty, listing.qty);
  const cityError = city ? '' : 'Select a delivery city.';
  const isValid = !qtyError && !cityError;
  const total = useMemo(() => (qtyError ? 0 : Number(qty) * listing.price), [qty, qtyError, listing.price]);

  const submit = (event) => {
    event.preventDefault();
    setTouched({ qty: true, city: true });
    if (!isValid || loading) return;
    setLoading(true);
    timer.current = setTimeout(() => {
      onConfirm({ listing, qty: Number(qty), city, total });
    }, 800);
  };

  const showQtyError = touched.qty && qtyError;
  const showCityError = touched.city && cityError;

  return (
    <Modal
      title="Place order"
      description="Stock is reserved for you as soon as the seller confirms."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" form="quick-buy-form" loading={loading} disabled={!isValid}>
            {loading ? 'Placing order' : 'Confirm order'}
          </Button>
        </>
      }
    >
      <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">{listing.title}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <BadgeCheck size={16} className="text-emerald-600" />
              {listing.seller}
            </p>
          </div>
          <Badge status={listing.grade === 'A' ? 'APPROVED' : 'CONFIRMED'} label={`Grade ${listing.grade}`} />
        </div>
        <p className="mt-3 text-sm text-slate-700">
          <span className="font-semibold tabular-nums">{formatPKR(listing.price)}</span> per meter
          <span className="mx-2 text-slate-300">|</span>
          <span className="tabular-nums">{formatNumber(listing.qty)}</span> {listing.unit} available
        </p>
      </div>

      <form id="quick-buy-form" onSubmit={submit} noValidate className="space-y-5">
        <div>
          <label htmlFor="buy-qty" className="mb-1.5 block text-sm font-medium text-slate-700">
            Quantity ({listing.unit})
          </label>
          <input
            id="buy-qty"
            type="number"
            inputMode="numeric"
            min={MIN_ORDER}
            max={listing.qty}
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, qty: true }))}
            placeholder={`Minimum ${MIN_ORDER}`}
            aria-invalid={Boolean(showQtyError)}
            aria-describedby={showQtyError ? 'buy-qty-error' : undefined}
            className={`w-full rounded-lg border px-3 py-2.5 text-sm tabular-nums text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 ${
              showQtyError ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-indigo-500'
            }`}
          />
          {showQtyError && (
            <p id="buy-qty-error" className="mt-1.5 text-xs text-rose-600">
              {qtyError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="buy-city" className="mb-1.5 block text-sm font-medium text-slate-700">
            Delivery city
          </label>
          <select
            id="buy-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, city: true }))}
            aria-invalid={Boolean(showCityError)}
            aria-describedby={showCityError ? 'buy-city-error' : undefined}
            className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:border-transparent focus:ring-2 ${
              city ? 'text-slate-900' : 'text-slate-400'
            } ${showCityError ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-indigo-500'}`}
          >
            <option value="">Choose a city</option>
            {CITIES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          {showCityError && (
            <p id="buy-city-error" className="mt-1.5 text-xs text-rose-600">
              {cityError}
            </p>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 p-4">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>Subtotal</span>
            <span className="tabular-nums">{total ? formatPKR(total) : '--'}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
            <span className="text-sm font-semibold text-slate-900">Order total</span>
            <span className="text-xl font-bold tabular-nums text-slate-900">{total ? formatPKR(total) : '--'}</span>
          </div>
        </div>

        <p className="flex items-start gap-2 text-xs text-slate-500">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" />
          Payment is arranged directly with the seller after confirmation. Delivery is tracked manually in your orders.
        </p>
      </form>
    </Modal>
  );
}

QuickBuyModal.propTypes = {
  listing: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    qty: PropTypes.number.isRequired,
    unit: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    grade: PropTypes.string.isRequired,
    seller: PropTypes.string.isRequired,
  }).isRequired,
  initialQty: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};