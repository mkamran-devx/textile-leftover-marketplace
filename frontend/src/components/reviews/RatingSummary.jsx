import PropTypes from 'prop-types';
import { Star } from 'lucide-react';
import Stars from '../ui/Stars';
import { formatAverage } from '../../utils/reviews';

/**
 * Average rating, clickable star distribution and per-aspect averages.
 * @param {{
 *  summary: { count: number, average: number, distribution: Object<number, number>, aspects: Array<{ key: string, label: string, average: number }> },
 *  activeRating: number,
 *  onSelectRating: (rating: number) => void
 * }} props
 * `activeRating` is 0 when no star filter is applied. Selecting the active star again clears it.
 */
export default function RatingSummary({ summary, activeRating, onSelectRating }) {
  return (
    <section aria-label="Rating summary" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Rating summary</h2>

      <div className="mt-4 flex items-center gap-4">
        <p className="text-3xl font-bold tabular-nums text-slate-900">{formatAverage(summary.average)}</p>
        <div>
          <Stars value={summary.average} size={20} />
          <p className="mt-1 text-sm text-slate-500">
            Based on {summary.count} {summary.count === 1 ? 'review' : 'reviews'}
          </p>
        </div>
      </div>

      <ul aria-label="Filter by rating" className="mt-5 space-y-1">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = summary.distribution[star];
          const percent = summary.count ? Math.round((count / summary.count) * 100) : 0;
          const active = activeRating === star;
          return (
            <li key={star}>
              <button
                type="button"
                disabled={count === 0}
                aria-pressed={active}
                aria-label={`${star} star reviews, ${count}`}
                onClick={() => onSelectRating(active ? 0 : star)}
                className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 ${
                  active ? 'bg-indigo-50' : 'hover:bg-slate-50'
                }`}
              >
                <span className="flex w-8 items-center gap-1 font-medium tabular-nums text-slate-700">
                  {star}
                  <Star size={16} className="fill-amber-500 text-amber-500" />
                </span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <span className="block h-full rounded-full bg-amber-500" style={{ width: `${percent}%` }} />
                </span>
                <span className="w-8 text-right tabular-nums text-slate-500">{count}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <h3 className="text-xs font-medium uppercase tracking-wider text-slate-500">What buyers rate</h3>
        <ul className="mt-4 space-y-4">
          {summary.aspects.map((aspect) => (
            <li key={aspect.key}>
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="font-medium text-slate-700">{aspect.label}</span>
                <span className="font-bold tabular-nums text-slate-900">{formatAverage(aspect.average)}</span>
              </div>
              <div
                className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={Math.round(aspect.average * 10) / 10}
                aria-valuemin={0}
                aria-valuemax={5}
                aria-label={aspect.label}
              >
                <div className="h-full rounded-full bg-indigo-600" style={{ width: `${(aspect.average / 5) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

RatingSummary.propTypes = {
  summary: PropTypes.shape({
    count: PropTypes.number.isRequired,
    average: PropTypes.number.isRequired,
    distribution: PropTypes.object.isRequired,
    aspects: PropTypes.arrayOf(
      PropTypes.shape({
        key: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
        average: PropTypes.number.isRequired,
      })
    ).isRequired,
  }).isRequired,
  activeRating: PropTypes.number.isRequired,
  onSelectRating: PropTypes.func.isRequired,
};