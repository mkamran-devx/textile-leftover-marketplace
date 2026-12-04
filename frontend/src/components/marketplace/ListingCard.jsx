import PropTypes from 'prop-types';
import { BadgeCheck, Heart, Layers, Star } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatNumber, formatPKR } from '../../utils/format';

const LOW_STOCK_THRESHOLD = 100;

/**
 * Marketplace product card.
 * @param {{
 *  listing: { id: number, title: string, fabricType: string, qty: number, unit: string, price: number, grade: string, seller: string, sellerRating: number, image: string },
 *  saved: boolean,
 *  onToggleSave: Function,
 *  onBuy: Function,
 *  onNegotiate: Function,
 *  onOpen: Function
 * }} props
 */
export default function ListingCard({ listing, saved, onToggleSave, onBuy, onNegotiate, onOpen }) {
  const lowStock = listing.qty <= LOW_STOCK_THRESHOLD;
  const gradeStatus = listing.grade === 'A' ? 'APPROVED' : 'CONFIRMED';

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpen(listing)}
          aria-label={`View ${listing.title}`}
          className="block h-44 w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
          style={{ background: listing.image }}
        />
        <span className="pointer-events-none absolute inset-0 bg-slate-900/10" />

        <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm">
          <Layers size={16} className="text-indigo-600" />
          {listing.fabricType}
        </span>

        {lowStock && (
          <span className="pointer-events-none absolute left-3 top-3">
            <Badge status="PENDING" label="Limited stock" />
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleSave(listing)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-500 shadow-sm transition hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Heart size={16} className={saved ? 'fill-rose-600 text-rose-600' : ''} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-snug text-slate-900">{listing.title}</h3>
          <Badge status={gradeStatus} label={`Grade ${listing.grade}`} className="shrink-0" />
        </div>

        <div className="mt-2 flex items-center gap-3 text-sm text-slate-500">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <BadgeCheck size={16} className="shrink-0 text-emerald-600" />
            <span className="truncate">{listing.seller}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-700">
            <Star size={16} className="fill-amber-500 text-amber-500" />
            {listing.sellerRating.toFixed(1)}
          </span>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">Price</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums text-slate-900">
              {formatPKR(listing.price)}
              <span className="ml-1 text-sm font-medium text-slate-500">/ m</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">Available</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums text-slate-900">
              {formatNumber(listing.qty)}
              <span className="ml-1 text-sm font-medium text-slate-500">{listing.unit}</span>
            </dd>
          </div>
        </dl>

        <div className="mt-5 grid grid-cols-2 gap-2 pt-1">
          <Button size="sm" onClick={() => onBuy(listing)}>
            Buy Now
          </Button>
          <Button size="sm" variant="ai" onClick={() => onNegotiate(listing)}>
            AI Negotiate
          </Button>
        </div>
      </div>
    </article>
  );
}

ListingCard.propTypes = {
  listing: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    fabricType: PropTypes.string.isRequired,
    qty: PropTypes.number.isRequired,
    unit: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    grade: PropTypes.string.isRequired,
    seller: PropTypes.string.isRequired,
    sellerRating: PropTypes.number.isRequired,
    image: PropTypes.string.isRequired,
  }).isRequired,
  saved: PropTypes.bool.isRequired,
  onToggleSave: PropTypes.func.isRequired,
  onBuy: PropTypes.func.isRequired,
  onNegotiate: PropTypes.func.isRequired,
  onOpen: PropTypes.func.isRequired,
};