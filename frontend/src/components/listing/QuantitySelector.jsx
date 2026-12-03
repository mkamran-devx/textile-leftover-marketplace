import PropTypes from 'prop-types';
import { Minus, Plus } from 'lucide-react';
import { formatNumber } from '../../utils/format';

const PRESETS = [100, 250, 500];

/**
 * Quantity stepper with presets and validation message.
 * @param {{
 *  id: string,
 *  value: string,
 *  onChange: (value: string) => void,
 *  onBlur?: Function,
 *  min: number,
 *  max: number,
 *  step?: number,
 *  unit: string,
 *  error?: string
 * }} props
 */
export default function QuantitySelector({ id, value, onChange, onBlur, min, max, step = 10, unit, error }) {
  const current = Number(value) || 0;

  const stepBy = (direction) => {
    const next = Math.min(max, Math.max(min, current + direction * step));
    onChange(String(next));
  };

  const presets = [...PRESETS.filter((p) => p < max), max];

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        Quantity ({unit})
      </label>
      <div className="flex items-stretch gap-2">
        <button
          type="button"
          onClick={() => stepBy(-1)}
          disabled={current <= min}
          aria-label={`Decrease by ${step}`}
          className="inline-flex w-11 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Minus size={16} />
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={`Minimum ${min}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`min-w-0 flex-1 rounded-lg border px-3 py-2.5 text-center text-sm font-semibold tabular-nums text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 focus:border-transparent focus:ring-2 ${
            error ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-indigo-500'
          }`}
        />
        <button
          type="button"
          onClick={() => stepBy(1)}
          disabled={current >= max}
          aria-label={`Increase by ${step}`}
          className="inline-flex w-11 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
        </button>
      </div>

      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-rose-600">
          {error}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(String(preset))}
            aria-pressed={current === preset}
            className={`rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              current === preset
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {preset === max ? `All ${formatNumber(max)}` : formatNumber(preset)}
          </button>
        ))}
      </div>
    </div>
  );
}

QuantitySelector.propTypes = {
  id: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  min: PropTypes.number.isRequired,
  max: PropTypes.number.isRequired,
  step: PropTypes.number,
  unit: PropTypes.string.isRequired,
  error: PropTypes.string,
};