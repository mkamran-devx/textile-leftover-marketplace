import PropTypes from 'prop-types';
import { BadgeCheck, ImagePlus, Layers, Star } from 'lucide-react';
import Badge from '../ui/Badge';
import { formatNumber, formatPKR } from '../../utils/format';

const LOW_STOCK_THRESHOLD = 100;

/**
 * Live, non-interactive preview of how the listing will look on the marketplace.
 * @param {{
 *  values: { title: string, fabricType: string, grade: string, price: string, qty: string, minOrder: string, allowNegotiation: boolean },
 *  coverUrl?: string,
 *  sellerName: string,
 *  sellerRating: number
 * }} props
 */
export default function ListingPreview({ values, coverUrl, sellerName, sellerRating }) {
  const price = Number(values.price) || 0;
  const qty = Number(values.qty) || 0;
  const minOrder = Number(values.minOrder) || 0;
  const title = values.title.trim();
  const lowStock = qty > 0 && qty <= LOW_STOCK_THRESHOLD;

  const details = [
    { label: 'Total stock value', value: price > 0 && qty > 0 ? formatPKR(price * qty) : '--' },
    { label: 'Minimum order', value: minOrder > 0 ? `${formatNumber(minOrder)} meters` : '--' },
    { label: 'Negotiation', value: values.allowNegotiation ? 'Open to offers' : 'Fixed price' },
  ];

  return (
    <section aria-label="Listing preview" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Live preview</h2>
        <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Marketplace card</span>
      </div>

      <article aria-hidden="true" className="pointer-events-none mt-4 select-none overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-44 bg-slate-100">
          {coverUrl ? (
            <img src={coverUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
              <ImagePlus size={24} />
              <span className="text-xs font-medium">Your cover photo appears here</span>
            </div>
          )}
          {values.fabricType && (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm">
              <Layers size={16} className="text-indigo-600" />
              {values.fabricType}
            </span>
          )}
          {lowStock && (
            <span className="absolute left-3 top-3">
              <Badge status="PENDING" label="Limited stock" />
            </span>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className={`text-lg font-semibold leading-snug ${title ? 'text-slate-900' : 'text-slate-400'}`}>
              {title || 'Your listing title'}
            </h3>
            {values.grade && (
              <Badge
                status={values.grade === 'A' ? 'APPROVED' : 'CONFIRMED'}
                label={`Grade ${values.grade}`}
                className="shrink-0"
              />
            )}
          </div>

          <div className="mt-2 flex items-center gap-3 text-sm text-slate-500">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <BadgeCheck size={16} className="shrink-0 text-emerald-600" />
              <span className="truncate">{sellerName}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-700">
              <Star size={16} className="fill-amber-500 text-amber-500" />
              {sellerRating.toFixed(1)}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">Price</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                {price > 0 ? formatPKR(price) : '--'}
                <span className="ml-1 text-sm font-medium text-slate-500">/ m</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">Available</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                {qty > 0 ? formatNumber(qty) : '--'}
                <span className="ml-1 text-sm font-medium text-slate-500">meters</span>
              </dd>
            </div>
          </dl>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <span className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white">
              Buy Now
            </span>
            <span className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1.5 text-sm font-semibold text-white">
              AI Negotiate
            </span>
          </div>
        </div>
      </article>

      <dl className="mt-5 space-y-3">
        {details.map(({ label, value }) => (
          <div key={label} className="flex items-baseline justify-between gap-4">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="text-sm font-semibold tabular-nums text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

ListingPreview.propTypes = {
  values: PropTypes.shape({
    title: PropTypes.string.isRequired,
    fabricType: PropTypes.string.isRequired,
    grade: PropTypes.string.isRequired,
    price: PropTypes.string.isRequired,
    qty: PropTypes.string.isRequired,
    minOrder: PropTypes.string.isRequired,
    allowNegotiation: PropTypes.bool.isRequired,
  }).isRequired,
  coverUrl: PropTypes.string,
  sellerName: PropTypes.string.isRequired,
  sellerRating: PropTypes.number.isRequired,
};