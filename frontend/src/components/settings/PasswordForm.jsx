import { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Check, Circle, KeyRound } from 'lucide-react';
import Button from '../ui/Button';
import PasswordField from '../ui/PasswordField';
import { useToast } from '../ui/Toast';
import { PASSWORD_RULES, passwordStrength, validatePassword } from '../../utils/settings';

const EMPTY = { current: '', next: '', confirm: '' };
const SEGMENT_COLORS = ['bg-slate-200', 'bg-rose-600', 'bg-amber-600', 'bg-emerald-600', 'bg-emerald-600'];
const LABEL_COLORS = ['text-slate-500', 'text-rose-600', 'text-amber-600', 'text-emerald-600', 'text-emerald-600'];

/**
 * Change-password form with live requirements and strength meter.
 * @param {{ currentPassword: string, onChanged: (password: string) => void }} props
 */
export default function PasswordForm({ currentPassword, onChanged }) {
  const { showToast } = useToast();
  const timer = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const errors = useMemo(() => validatePassword(values), [values]);
  const invalid = Object.values(errors).some(Boolean);
  const strength = passwordStrength(values.next);

  useEffect(() => () => clearTimeout(timer.current), []);

  const setField = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (key === 'current') setServerError('');
  };
  const touch = (key) => setTouched((current) => ({ ...current, [key]: true }));
  const shown = (key) => {
    if (!touched[key]) return '';
    if (key === 'current' && serverError) return serverError;
    return errors[key];
  };

  const submit = (event) => {
    event.preventDefault();
    setTouched({ current: true, next: true, confirm: true });
    if (invalid || loading) return;
    setLoading(true);
    timer.current = setTimeout(() => {
      setLoading(false);
      if (values.current !== currentPassword) {
        setServerError('The current password you entered is incorrect.');
        return;
      }
      onChanged(values.next);
      setValues(EMPTY);
      setTouched({});
      showToast('Password updated. Use your new password the next time you sign in.', 'success');
    }, 900);
  };

  return (
    <section aria-label="Change password" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Change password</h2>
      <p className="mt-1 text-sm text-slate-500">Choose a strong password that you do not use on any other site.</p>

      <form onSubmit={submit} noValidate className="mt-6 max-w-lg space-y-5">
        <PasswordField
          id="password-current"
          label="Current password"
          value={values.current}
          onChange={(value) => setField('current', value)}
          onBlur={() => touch('current')}
          error={shown('current')}
          placeholder="Enter your current password"
          autoComplete="current-password"
          hint="Demo accounts use textile123."
        />

        <div>
          <PasswordField
            id="password-new"
            label="New password"
            value={values.next}
            onChange={(value) => setField('next', value)}
            onBlur={() => touch('next')}
            error={shown('next')}
            placeholder="Create a new password"
            autoComplete="new-password"
          />

          <div className="mt-3" aria-live="polite">
            <div className="flex gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className={`h-1.5 flex-1 rounded-full ${segment <= strength.score ? SEGMENT_COLORS[strength.score] : 'bg-slate-200'}`}
                />
              ))}
            </div>
            <p className={`mt-1.5 text-xs font-semibold ${LABEL_COLORS[strength.score]}`}>
              Password strength: {strength.label}
            </p>
          </div>

          <ul className="mt-3 space-y-1.5">
            {PASSWORD_RULES.map((rule) => {
              const ok = rule.test(values.next);
              return (
                <li key={rule.key} className="flex items-center gap-2 text-sm">
                  {ok ? (
                    <Check size={16} className="shrink-0 text-emerald-600" />
                  ) : (
                    <Circle size={16} className="shrink-0 text-slate-300" />
                  )}
                  <span className={ok ? 'text-slate-700' : 'text-slate-500'}>{rule.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <PasswordField
          id="password-confirm"
          label="Confirm new password"
          value={values.confirm}
          onChange={(value) => setField('confirm', value)}
          onBlur={() => touch('confirm')}
          error={shown('confirm')}
          placeholder="Re-enter the new password"
          autoComplete="new-password"
        />

        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center">
          <Button type="submit" icon={KeyRound} loading={loading} disabled={invalid}>
            {loading ? 'Updating password' : 'Update password'}
          </Button>
          <Button
            variant="ghost"
            disabled={loading || (!values.current && !values.next && !values.confirm)}
            onClick={() => {
              setValues(EMPTY);
              setTouched({});
              setServerError('');
            }}
          >
            Clear form
          </Button>
        </div>
      </form>
    </section>
  );
}

PasswordForm.propTypes = {
  currentPassword: PropTypes.string.isRequired,
  onChanged: PropTypes.func.isRequired,
};