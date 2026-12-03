import PropTypes from 'prop-types';
import { ShieldCheck } from 'lucide-react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { maskNtn } from '../../utils/settings';

/**
 * Read-only account overview with verification facts.
 * @param {{
 *  user: { id: string, name: string, email: string, initials: string, status: string },
 *  roleLabel: string,
 *  facts: { memberSince: string, ntn: string|null },
 *  onRequestChange: Function
 * }} props
 */
export default function AccountCard({ user, roleLabel, facts, onRequestChange }) {
  const rows = [
    { label: 'Account ID', value: user.id },
    { label: 'Account type', value: roleLabel },
    { label: 'Member since', value: facts.memberSince },
  ];
  if (facts.ntn) rows.push({ label: 'NTN', value: maskNtn(facts.ntn), mono: true });

  return (
    <section aria-label="Account overview" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <Avatar initials={user.initials} name={user.name} size="xl" tone="solid" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-semibold text-slate-900">{user.name}</h2>
          <p className="mt-0.5 truncate text-sm text-slate-500">{user.email}</p>
          <div className="mt-3">
            <Badge status={user.status} label={user.status === 'APPROVED' ? 'Verified account' : undefined} />
          </div>
        </div>
      </div>

      <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map(({ label, value, mono }) => (
          <div key={label}>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</dt>
            <dd className={`mt-1 text-sm font-semibold text-slate-900 ${mono ? 'font-mono tabular-nums' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>

      {facts.ntn && (
        <div className="mt-5 flex flex-col gap-3 rounded-lg bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-sm text-slate-700">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" />
            Your NTN and CNIC were verified by the admin team, so they cannot be edited here.
          </p>
          <Button variant="secondary" size="sm" className="shrink-0" onClick={onRequestChange}>
            Request a change
          </Button>
        </div>
      )}
    </section>
  );
}

AccountCard.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    initials: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
  }).isRequired,
  roleLabel: PropTypes.string.isRequired,
  facts: PropTypes.shape({
    memberSince: PropTypes.string.isRequired,
    ntn: PropTypes.string,
  }).isRequired,
  onRequestChange: PropTypes.func.isRequired,
};