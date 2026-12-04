import { useState } from 'react';
import PropTypes from 'prop-types';
import { Eye, EyeOff, Lock } from 'lucide-react';

/**
 * Password input with a show/hide toggle, validation message and hint.
 * @param {{
 *  id: string,
 *  label: string,
 *  value: string,
 *  onChange: (value: string) => void,
 *  onBlur?: Function,
 *  error?: string,
 *  hint?: string,
 *  placeholder?: string,
 *  autoComplete?: string
 * }} props
 */
export default function PasswordField({ id, label, value, onChange, onBlur, error, hint, placeholder, autoComplete }) {
  const [visible, setVisible] = useState(false);
  const ring = error ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-indigo-500';
  let describedBy;
  if (error) describedBy = `${id}-error`;
  else if (hint) describedBy = `${id}-hint`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <Lock size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          autoComplete={autoComplete}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 ${ring}`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-rose-600">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}

PasswordField.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  error: PropTypes.string,
  hint: PropTypes.string,
  placeholder: PropTypes.string,
  autoComplete: PropTypes.string,
};