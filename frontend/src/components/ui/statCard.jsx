/* export default function StatCard({ label, value, change, icon: Icon, color = 'indigo' }) {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    blue: 'bg-blue-50 text-blue-600',
    rose: 'bg-rose-50 text-rose-600',
  };
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{value}</p>
          {change && (
            <p className={`text-xs mt-2 font-medium ${change.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}`}>
              {change} from last month
            </p>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-lg ${colors[color]}`}>
            <Icon size={24} />
          </div>
        )}
      </div>
    </div>
  );
} */

  import PropTypes from 'prop-types';
import { TrendingUp, TrendingDown } from 'lucide-react';

/**
 * KPI card for dashboards.
 * @param {{ label: string, value: string|number, icon: React.ElementType, trend?: number, trendLabel?: string, className?: string }} props
 * `trend` is a percentage change; positive renders emerald, negative rose.
 */
export default function StatCard({ label, value, icon: Icon, trend, trendLabel = 'vs last month', className = '' }) {
  const hasTrend = typeof trend === 'number';
  const isUp = hasTrend && trend >= 0;

  return (
    <div
      className={`bg-white border border-slate-200 rounded-xl shadow-sm p-6 hover:shadow-md transition ${className}`}
    >
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
        {Icon && (
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Icon size={24} />
          </span>
        )}
      </div>

      <p className="mt-3 text-3xl font-bold text-slate-900 tabular-nums">{value}</p>

      {hasTrend && (
        <div className="mt-3 flex items-center gap-1.5 text-sm">
          <span
            className={`inline-flex items-center gap-1 font-semibold ${
              isUp ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {isUp ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {Math.abs(trend)}%
          </span>
          <span className="text-slate-500">{trendLabel}</span>
        </div>
      )}
    </div>
  );
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.elementType,
  trend: PropTypes.number,
  trendLabel: PropTypes.string,
  className: PropTypes.string,
};