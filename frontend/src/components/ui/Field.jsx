import PropTypes from 'prop-types';

/**
 * Labelled form control with validation message, hint, prefix/suffix and character counter.
 * @param {{
 *  id: string,
 *  label: string,
 *  as?: 'input'|'select'|'textarea',
 *  type?: string,
 *  value: string,
 *  onChange: (value: string) => void,
 *  onBlur?: Function,
 *  error?: string,
 *  hint?: string,
 *  placeholder?: string,
 *  prefix?: string,
 *  suffix?: string,
 *  options?: string[],
 *  rows?: number,
 *  maxLength?: number,
 *  showCount?: boolean,
 *  optional?: boolean,
 *  disabled?: boolean,
 *  inputMode?: string,
 *  min?: number,
 *  max?: number,
 *  step?: number,
 *  className?: string
 * }} props
 * `onChange` receives the new string value. An `error` replaces the `hint` and turns the border rose.
 */
export default function Field({
  id,
  label,
  as = 'input',
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  hint,
  placeholder,
  prefix,
  suffix,
  options = [],
  rows = 4,
  maxLength,
  showCount = false,
  optional = false,
  disabled = false,
  inputMode,
  min,
  max,
  step,
  className = '',
}) {
  const ring = error ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-indigo-500';
  const base = `w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 disabled:bg-slate-50 disabled:text-slate-400 ${ring}`;
  let describedBy;
  if (error) describedBy = `${id}-error`;
  else if (hint) describedBy = `${id}-hint`;

  const shared = {
    id,
    value,
    disabled,
    onBlur,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy,
  };

  let control;
  if (as === 'select') {
    control = (
      <select
        {...shared}
        onChange={(e) => onChange(e.target.value)}
        className={`${base} ${value ? 'text-slate-900' : 'text-slate-400'}`}
      >
        <option value="">{placeholder || 'Choose an option'}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  } else if (as === 'textarea') {
    control = (
      <textarea
        {...shared}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`${base} resize-none text-slate-900`}
      />
    );
  } else {
    control = (
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
            {prefix}
          </span>
        )}
        <input
          {...shared}
          type={type}
          inputMode={inputMode}
          min={min}
          max={max}
          step={step}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`${base} text-slate-900 ${prefix ? 'pl-12' : ''} ${suffix ? 'pr-16' : ''}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
            {suffix}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {optional && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </label>
      {control}
      {(error || hint || (showCount && maxLength)) && (
        <div className="mt-1.5 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {error && (
              <p id={`${id}-error`} className="text-xs text-rose-600">
                {error}
              </p>
            )}
            {!error && hint && (
              <p id={`${id}-hint`} className="text-xs text-slate-500">
                {hint}
              </p>
            )}
          </div>
          {showCount && maxLength && (
            <span className="shrink-0 text-xs tabular-nums text-slate-500">
              {String(value).length} / {maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

Field.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  as: PropTypes.oneOf(['input', 'select', 'textarea']),
  type: PropTypes.string,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  error: PropTypes.string,
  hint: PropTypes.string,
  placeholder: PropTypes.string,
  prefix: PropTypes.string,
  suffix: PropTypes.string,
  options: PropTypes.arrayOf(PropTypes.string),
  rows: PropTypes.number,
  maxLength: PropTypes.number,
  showCount: PropTypes.bool,
  optional: PropTypes.bool,
  disabled: PropTypes.bool,
  inputMode: PropTypes.string,
  min: PropTypes.number,
  max: PropTypes.number,
  step: PropTypes.number,
  className: PropTypes.string,
};