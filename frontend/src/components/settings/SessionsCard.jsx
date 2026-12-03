import PropTypes from 'prop-types';
import { LogOut, Monitor, Smartphone } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

const ICONS = { desktop: Monitor, mobile: Smartphone };

/**
 * List of devices signed in to the account.
 * @param {{
 *  sessions: Array<{ id: string, device: string, location: string, lastActive: string, kind: 'desktop'|'mobile', current: boolean }>,
 *  onSignOut: (id: string) => void,
 *  onSignOutOthers: Function
 * }} props
 */
export default function SessionsCard({ sessions, onSignOut, onSignOutOthers }) {
  const others = sessions.filter((session) => !session.current).length;

  return (
    <section aria-label="Active sessions" className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 p-6 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Active sessions</h2>
          <p className="mt-1 text-sm text-slate-500">Devices that are currently signed in to your account.</p>
        </div>
        <Button variant="secondary" size="sm" icon={LogOut} disabled={others === 0} onClick={onSignOutOthers} className="shrink-0">
          Sign out other devices
        </Button>
      </div>

      <ul className="divide-y divide-slate-100 border-t border-slate-100">
        {sessions.map((session) => {
          const Icon = ICONS[session.kind] || Monitor;
          return (
            <li key={session.id} className="flex items-center gap-4 px-6 py-4 transition hover:bg-slate-50">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Icon size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">{session.device}</p>
                <p className="truncate text-sm text-slate-500">
                  {session.location}, {session.lastActive}
                </p>
              </div>
              {session.current ? (
                <Badge status="APPROVED" label="This device" className="shrink-0" />
              ) : (
                <Button variant="ghost" size="sm" onClick={() => onSignOut(session.id)} className="shrink-0">
                  Sign out
                </Button>
              )}
            </li>
          );
        })}
        {others === 0 && (
          <li className="px-6 py-4 text-sm text-slate-500">No other devices are signed in to your account.</li>
        )}
      </ul>
    </section>
  );
}

SessionsCard.propTypes = {
  sessions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      device: PropTypes.string.isRequired,
      location: PropTypes.string.isRequired,
      lastActive: PropTypes.string.isRequired,
      kind: PropTypes.oneOf(['desktop', 'mobile']).isRequired,
      current: PropTypes.bool.isRequired,
    })
  ).isRequired,
  onSignOut: PropTypes.func.isRequired,
  onSignOutOthers: PropTypes.func.isRequired,
};