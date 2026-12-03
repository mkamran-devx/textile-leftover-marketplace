import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Activity, Package, ShoppingCart, UserCheck } from 'lucide-react';
import EmptyState from '../ui/EmptyState';
import { ACTIVITY_TABS } from '../../data/adminData';

const TYPE_ICONS = {
  VERIFICATION: UserCheck,
  ORDER: ShoppingCart,
  LISTING: Package,
};

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  rose: 'bg-rose-50 text-rose-600',
};

/**
 * Filterable list of recent platform events.
 * @param {{ items: Array<{ id: number, type: string, tone: 'indigo'|'emerald'|'rose', text: string, time: string }> }} props
 */
export default function ActivityFeed({ items }) {
  const [tab, setTab] = useState('ALL');

  const visible = useMemo(() => (tab === 'ALL' ? items : items.filter((item) => item.type === tab)), [items, tab]);

  return (
    <section aria-label="Recent activity" className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="p-6 pb-4">
        <h2 className="text-lg font-semibold text-slate-900">Recent activity</h2>
        <p className="mt-1 text-sm text-slate-500">What is happening across the platform.</p>
        <div className="mt-4 flex gap-2 overflow-x-auto" role="tablist" aria-label="Filter activity">
          {ACTIVITY_TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                tab === key ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visible.length > 0 ? (
        <ul className="divide-y divide-slate-100 border-t border-slate-100">
          {visible.map((item) => {
            const Icon = TYPE_ICONS[item.type] || Activity;
            return (
              <li key={item.id} className="flex items-start gap-3 px-6 py-4 transition hover:bg-slate-50">
                <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONES[item.tone]}`}>
                  <Icon size={20} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-slate-700">{item.text}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{item.time}</p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="border-t border-slate-100">
          <EmptyState
            bordered={false}
            icon={Activity}
            title="No activity in this view"
            description="Nothing has happened in this category yet. Switch back to all activity to see everything."
            action={{ label: 'Show all activity', onClick: () => setTab('ALL') }}
          />
        </div>
      )}
    </section>
  );
}

ActivityFeed.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      type: PropTypes.string.isRequired,
      tone: PropTypes.oneOf(['indigo', 'emerald', 'rose']).isRequired,
      text: PropTypes.string.isRequired,
      time: PropTypes.string.isRequired,
    })
  ).isRequired,
};