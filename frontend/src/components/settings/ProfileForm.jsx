import { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Field from '../ui/Field';
import { useToast } from '../ui/Toast';
import SaveBar from './SaveBar';
import { CITIES } from '../../data/listingForm';
import { validateProfile } from '../../utils/settings';

const noop = () => {};

/**
 * Editable business and contact details.
 * @param {{
 *  initialValues: { businessName: string, contactName: string, phone: string, city: string, address: string, about: string },
 *  email: string,
 *  onDirtyChange: (dirty: boolean) => void
 * }} props
 * `onDirtyChange` must be a stable callback.
 */
export default function ProfileForm({ initialValues, email, onDirtyChange }) {
  const { showToast } = useToast();
  const timer = useRef(null);
  const [saved, setSaved] = useState(initialValues);
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [saving, setSaving] = useState(false);

  const errors = useMemo(() => validateProfile(values), [values]);
  const invalid = Object.values(errors).some(Boolean);
  const dirty = Object.keys(saved).some((key) => saved[key] !== values[key]);

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const bind = (key) => ({
    id: `profile-${key}`,
    value: values[key],
    onChange: (value) => setValues((current) => ({ ...current, [key]: value })),
    onBlur: () => setTouched((current) => ({ ...current, [key]: true })),
    error: touched[key] ? errors[key] : '',
  });

  const discard = () => {
    setValues(saved);
    setTouched({});
    showToast('Your changes were discarded.', 'info');
  };

  const submit = (event) => {
    event.preventDefault();
    setTouched(Object.fromEntries(Object.keys(values).map((key) => [key, true])));
    if (invalid || !dirty || saving) return;
    setSaving(true);
    timer.current = setTimeout(() => {
      const clean = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
      setSaved(clean);
      setValues(clean);
      setSaving(false);
      showToast('Profile updated. Buyers will see your new details.', 'success');
    }, 800);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Business profile</h2>
        <p className="mt-1 text-sm text-slate-500">This information appears on your listings and in conversations with buyers.</p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field {...bind('businessName')} label="Business name" placeholder="e.g. Lahore Textiles" maxLength={80} className="sm:col-span-2" />
          <Field {...bind('contactName')} label="Contact person" placeholder="Full name" />
          <Field
            id="profile-email"
            label="Login email"
            type="email"
            value={email}
            onChange={noop}
            disabled
            hint="To change your login email, contact support."
          />
          <Field
            {...bind('phone')}
            label="Phone"
            type="tel"
            inputMode="tel"
            placeholder="+92 300 1234567"
            hint="Used for delivery coordination. Buyers see it only after an order is confirmed."
          />
          <Field {...bind('city')} label="City" as="select" options={CITIES} placeholder="Choose a city" />
          <Field {...bind('address')} label="Business address" placeholder="Plot, street and area" className="sm:col-span-2" />
          <Field
            {...bind('about')}
            label="About your business"
            as="textarea"
            rows={4}
            optional
            maxLength={300}
            showCount
            placeholder="Tell buyers what you produce and what makes your stock worth ordering."
            className="sm:col-span-2"
          />
        </div>
      </section>

      <SaveBar dirty={dirty} canSave={dirty && !invalid && !saving} saving={saving} onDiscard={discard} />
    </form>
  );
}

ProfileForm.propTypes = {
  initialValues: PropTypes.shape({
    businessName: PropTypes.string.isRequired,
    contactName: PropTypes.string.isRequired,
    phone: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    address: PropTypes.string.isRequired,
    about: PropTypes.string.isRequired,
  }).isRequired,
  email: PropTypes.string.isRequired,
  onDirtyChange: PropTypes.func.isRequired,
};