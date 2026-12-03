import PropTypes from 'prop-types';
import { Sparkles } from 'lucide-react';
import Badge from '../ui/Badge';
import { acceptanceOutlook } from '../../utils/negotiation';
import { formatPKR } from '../../utils/format';

/**
 * Assistant panel showing where the buyer's latest offer sits against typical settlement prices.
 * @param {{ listing: { price: number, fabricType: string }, offer: number }} props
 */
export default function MarketInsight({ listing, offer }) {
  const min = Math.round(listing.price * 0.75);
  const max = listing.price;
  const bandLow = Math.round(listing.price * 0.85);
  const bandHigh = Math.round(listing.price * 0.95);
  const position = (value) => Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const outlook = acceptanceOutlook(offer, listing.price);

  return (
    <section aria-label="Market insight" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Sparkles size={16} />
        </span>
        <h2 className="text-lg font-semibold text-slate-900">Market insight</h2>
      </div>
      <p className="mt-2 text-sm text-slate-500">
        Recent {listing.fabricType.toLowerCase()} lots typically settle between{' '}
        <span className="font-semibold tabular-nums text-slate-700">{formatPKR(bandLow)}</span> and{' '}
        <span className="font-semibold tabular-nums text-slate-700">{formatPKR(bandHigh)}</span> per meter.
      </p>

      <div className="relative mt-6 h-2 rounded-full bg-slate-200">
        <span
          className="absolute h-2 rounded-full bg-indigo-200"
          style={{ left: `${position(bandLow)}%`, width: `${position(bandHigh) - position(bandLow)}%` }}
        />
        <span
          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600 ring-2 ring-white"
          style={{ left: `${position(offer)}%` }}
          aria-label={`Your offer: ${formatPKR(offer)}`}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs tabular-nums text-slate-500">
        <span>{formatPKR(min)}</span>
        <span>{formatPKR(max)}</span>
      </div>

      <div className="mt-5 flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
        <p className="text-sm text-slate-700">Chance your last offer settles</p>
        <Badge status={outlook.status} label={outlook.label} />
      </div>
    </section>
  );
}

MarketInsight.propTypes = {
  listing: PropTypes.shape({
    price: PropTypes.number.isRequired,
    fabricType: PropTypes.string.isRequired,
  }).isRequired,
  offer: PropTypes.number.isRequired,
};