import PropTypes from 'prop-types';
import { RotateCcw } from 'lucide-react';
import { formatPKR } from '../../utils/format';

const GRADES = ['A', 'B'];
const QTY_OPTIONS = [
  { value: 0, label: 'Any quantity' },
  { value: 100, label: '100 meters and above' },
  { value: 300, label: '300 meters and above' },
  { value: 500, label: '500 meters and above' },
  { value: 1000, label: '1,000 meters and above' },
];

function toggle(list, value) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function Checkbox({ id, checked, onChange, children, trailing }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 hover:bg-slate-50">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
      />
      <span className="flex-1 text-sm text-slate-700">{children}</span>
      {trailing != null && <span className="text-xs tabular-nums text-slate-500">{trailing}</span>}
    </label>
  );
}

Checkbox.propTypes = {
  id: PropTypes.string.isRequired,
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
  trailing: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

/**
 * Filter controls for the marketplace.
 * @param {{
 *  fabricTypes: Array<{ name: string, count: number }>,
 *  filters: { types: string[], grades: string[], maxPrice: number, minQty: number, topRated: boolean },
 *  priceCeiling: number,
 *  activeCount: number,
 *  onChange: (patch: object) => void,
 *  onReset: Function,
 *  idPrefix?: string
 * }} props
 */
export default function FilterPanel({ fabricTypes, filters, priceCeiling, activeCount, onChange, onReset, idPrefix = 'f' }) {
  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Filters</h2>
        <button
          type="button"
          onClick={onReset}
          disabled={activeCount === 0}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Fabric type</legend>
        <div className="space-y-0.5">
          {fabricTypes.map(({ name, count }) => (
            <Checkbox
              key={name}
              id={`${idPrefix}-type-${name}`}
              checked={filters.types.includes(name)}
              onChange={() => onChange({ types: toggle(filters.types, name) })}
              trailing={count}
            >
              {name}
            </Checkbox>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Grade</legend>
        <div className="space-y-0.5">
          {GRADES.map((grade) => (
            <Checkbox
              key={grade}
              id={`${idPrefix}-grade-${grade}`}
              checked={filters.grades.includes(grade)}
              onChange={() => onChange({ grades: toggle(filters.grades, grade) })}
            >
              {grade === 'A' ? 'Grade A (first quality)' : 'Grade B (minor defects)'}
            </Checkbox>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor={`${idPrefix}-price`} className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Max price per meter
          </label>
          <span className="text-sm font-semibold tabular-nums text-slate-900">{formatPKR(filters.maxPrice)}</span>
        </div>
        <input
          id={`${idPrefix}-price`}
          type="range"
          min={50}
          max={priceCeiling}
          step={10}
          value={filters.maxPrice}
          onChange={(e) => onChange({ maxPrice: Number(e.target.value) })}
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-indigo-600"
        />
        <div className="mt-1.5 flex justify-between text-xs tabular-nums text-slate-500">
          <span>PKR 50</span>
          <span>{formatPKR(priceCeiling)}</span>
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-qty`}
          className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-500"
        >
          Minimum available
        </label>
        <select
          id={`${idPrefix}-qty`}
          value={filters.minQty}
          onChange={(e) => onChange({ minQty: Number(e.target.value) })}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-transparent focus:ring-2 focus:ring-indigo-500"
        >
          {QTY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Seller</legend>
        <Checkbox
          id={`${idPrefix}-rated`}
          checked={filters.topRated}
          onChange={() => onChange({ topRated: !filters.topRated })}
        >
          Rated 4.6 and above
        </Checkbox>
      </fieldset>
    </div>
  );
}

FilterPanel.propTypes = {
  fabricTypes: PropTypes.arrayOf(
    PropTypes.shape({ name: PropTypes.string.isRequired, count: PropTypes.number.isRequired })
  ).isRequired,
  filters: PropTypes.shape({
    types: PropTypes.arrayOf(PropTypes.string).isRequired,
    grades: PropTypes.arrayOf(PropTypes.string).isRequired,
    maxPrice: PropTypes.number.isRequired,
    minQty: PropTypes.number.isRequired,
    topRated: PropTypes.bool.isRequired,
  }).isRequired,
  priceCeiling: PropTypes.number.isRequired,
  activeCount: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
  idPrefix: PropTypes.string,
};