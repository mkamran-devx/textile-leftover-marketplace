import PropTypes from 'prop-types';
import { CheckCircle2, Circle } from 'lucide-react';
import Button from '../ui/Button';

/**
 * Progress card listing which form sections still need attention.
 * @param {{
 *  sections: Array<{ key: string, label: string, left: number }>,
 *  percent: number,
 *  onReveal: Function
 * }} props
 * `left` is the number of invalid fields remaining in the section. `onReveal` shows their error messages.
 */
export default function CompletenessCard({ sections, percent, onReveal }) {
  const incomplete = sections.some((section) => section.left > 0);

  return (
    <section aria-label="Listing checklist" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Listing checklist</h2>
        <span className="text-sm font-bold tabular-nums text-slate-900">{percent}%</span>
      </div>

      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Listing completeness"
      >
        <div
          className={`h-full rounded-full transition-all ${percent === 100 ? 'bg-emerald-600' : 'bg-indigo-600'}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <ul className="mt-5 space-y-3">
        {sections.map((section) => {
          const done = section.left === 0;
          return (
            <li key={section.key} className="flex items-center gap-3">
              {done ? (
                <CheckCircle2 size={20} className="shrink-0 text-emerald-600" />
              ) : (
                <Circle size={20} className="shrink-0 text-slate-300" />
              )}
              <span className={`flex-1 text-sm ${done ? 'text-slate-500' : 'font-medium text-slate-900'}`}>
                {section.label}
              </span>
              {!done && (
                <span className="text-xs tabular-nums text-slate-500">
                  {section.left} {section.left === 1 ? 'field' : 'fields'} left
                </span>
              )}
            </li>
          );
        })}
      </ul>

      {incomplete ? (
        <Button variant="secondary" size="sm" fullWidth className="mt-5" onClick={onReveal}>
          Show missing fields
        </Button>
      ) : (
        <p className="mt-5 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
          All sections complete. Ready to publish.
        </p>
      )}
    </section>
  );
}

CompletenessCard.propTypes = {
  sections: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      left: PropTypes.number.isRequired,
    })
  ).isRequired,
  percent: PropTypes.number.isRequired,
  onReveal: PropTypes.func.isRequired,
};