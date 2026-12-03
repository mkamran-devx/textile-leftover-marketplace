import { DIGEST_OPTIONS } from '../data/settingsData';

const PHONE_PATTERN = /^(\+92|0)\d{9,10}$/;

export const PASSWORD_RULES = [
  { key: 'length', label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { key: 'case', label: 'Upper and lower case letters', test: (value) => /[a-z]/.test(value) && /[A-Z]/.test(value) },
  { key: 'number', label: 'At least one number', test: (value) => /\d/.test(value) },
];

const STRENGTH_LABELS = ['Enter a password', 'Weak', 'Fair', 'Good', 'Strong'];

/** Hides the middle of an NTN: 4419027-3 becomes 441****-3 */
export function maskNtn(ntn) {
  return ntn.replace(/^(\d{3})\d{4}-(\d)$/, '$1****-$2');
}

/**
 * Validates the profile form. Returns one key per field; an empty string means the field is valid.
 */
export function validateProfile(values) {
  const name = values.businessName.trim();
  const contact = values.contactName.trim();
  const phone = values.phone.replace(/[\s-]/g, '');
  const address = values.address.trim();

  const errors = {
    businessName: '',
    contactName: '',
    phone: '',
    city: values.city ? '' : 'Choose your city.',
    address: '',
    about: values.about.length > 300 ? 'Keep the description under 300 characters.' : '',
  };

  if (!name) errors.businessName = 'Enter your business name.';
  else if (name.length < 3) errors.businessName = 'Use at least 3 characters.';
  else if (name.length > 80) errors.businessName = 'Keep the name under 80 characters.';

  if (!contact) errors.contactName = 'Enter the name of the person who manages this account.';
  else if (contact.length < 3) errors.contactName = 'Use at least 3 characters.';

  if (!values.phone.trim()) errors.phone = 'Enter a phone number we can reach you on.';
  else if (!PHONE_PATTERN.test(phone)) errors.phone = 'Use a Pakistani number like +92 300 1234567 or 0300 1234567.';

  if (!address) errors.address = 'Enter your business address.';
  else if (address.length < 10) errors.address = 'Include the plot or shop number and the area.';

  return errors;
}

/**
 * Validates the change-password form. Returns one key per field.
 */
export function validatePassword({ current, next, confirm }) {
  const errors = { current: '', next: '', confirm: '' };

  if (!current) errors.current = 'Enter your current password.';

  if (!next) errors.next = 'Choose a new password.';
  else if (!PASSWORD_RULES.every((rule) => rule.test(next))) errors.next = 'Your new password does not meet all the requirements below.';
  else if (next === current) errors.next = 'Your new password must be different from the current one.';

  if (!confirm) errors.confirm = 'Re-enter your new password.';
  else if (confirm !== next) errors.confirm = 'The two passwords do not match.';

  return errors;
}

/** Returns { score: 0 to 4, label }. Score 0 means the field is empty. */
export function passwordStrength(value) {
  if (!value) return { score: 0, label: STRENGTH_LABELS[0] };
  const passed = PASSWORD_RULES.filter((rule) => rule.test(value)).length;
  const bonus = /[^A-Za-z0-9]/.test(value) || value.length >= 12 ? 1 : 0;
  const score = Math.max(1, Math.min(4, passed + bonus));
  return { score, label: STRENGTH_LABELS[score] };
}

/** Builds the default notification preferences for a list of events. */
export function defaultPrefs(events) {
  const matrix = {};
  events.forEach((event) => {
    matrix[event.id] = {
      email: true,
      app: event.id !== 'announcements',
      sms: ['orders', 'applications', 'disputes'].includes(event.id),
    };
  });
  return { pauseAll: false, digest: DIGEST_OPTIONS[0], quietHours: true, matrix };
}