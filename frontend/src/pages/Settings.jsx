import { useCallback, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Ban, Bell, LogOut, ShieldCheck, UserCog } from 'lucide-react';
import Button from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import AccountCard from '../components/settings/AccountCard';
import DeactivateModal from '../components/settings/DeactivateModal';
import NotificationPrefs from '../components/settings/NotificationPrefs';
import PasswordForm from '../components/settings/PasswordForm';
import ProfileForm from '../components/settings/ProfileForm';
import SessionsCard from '../components/settings/SessionsCard';
import {
  ACCOUNT_FACTS,
  DEMO_PASSWORD,
  INITIAL_SESSIONS,
  NOTIFICATION_EVENTS,
  PROFILE_DEFAULTS,
} from '../data/settingsData';
import { defaultPrefs } from '../utils/settings';
import { businessTypeLabel } from '../utils/verification';

const TABS = [
  { key: 'profile', label: 'Profile', icon: UserCog },
  { key: 'security', label: 'Security', icon: ShieldCheck },
  { key: 'notifications', label: 'Notifications', icon: Bell },
];

/**
 * Account settings for the signed-in user: profile, security and notification preferences.
 * @param {{ user: { id: string, name: string, email: string, role: string, status: string, initials: string, businessType: string } }} props
 */
export default function Settings({ user }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();

  const requested = params.get('tab');
  const tab = TABS.some((item) => item.key === requested) ? requested : 'profile';

  const [dirty, setDirty] = useState({ profile: false, notifications: false });
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [deactivateOpen, setDeactivateOpen] = useState(false);

  const isAdmin = user.role === 'ADMIN';
  const roleLabel = isAdmin ? 'Platform administrator' : businessTypeLabel(user.businessType);
  const facts = ACCOUNT_FACTS[user.id] || { memberSince: '2026', ntn: null };
  const profileDefaults = PROFILE_DEFAULTS[user.id] || PROFILE_DEFAULTS['U-001'];
  const events = isAdmin ? NOTIFICATION_EVENTS.admin : NOTIFICATION_EVENTS.seller;
  const prefsDefaults = useMemo(() => defaultPrefs(events), [events]);

  const onProfileDirty = useCallback((value) => setDirty((current) => ({ ...current, profile: value })), []);
  const onPrefsDirty = useCallback((value) => setDirty((current) => ({ ...current, notifications: value })), []);
  const closeDeactivate = useCallback(() => setDeactivateOpen(false), []);

  const signOutSession = (id) => {
    const target = sessions.find((session) => session.id === id);
    setSessions((list) => list.filter((session) => session.id !== id));
    if (target) showToast(`${target.device} was signed out.`, 'info');
  };

  const signOutOthers = () => {
    setSessions((list) => list.filter((session) => session.current));
    showToast('All other devices were signed out.', 'success');
  };

  const signOut = () => {
    showToast('You have been signed out.', 'info');
    navigate('/');
  };

  const deactivate = () => {
    setDeactivateOpen(false);
    showToast('Your account has been deactivated. We hope to see you again.', 'error');
    navigate('/');
  };

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your profile, password and how TextileLink contacts you.</p>
        </div>
        <Button variant="secondary" icon={LogOut} onClick={signOut}>
          Sign out
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className="lg:sticky lg:top-24 lg:self-start">
          <div role="tablist" aria-orientation="vertical" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {TABS.map(({ key, label, icon: Icon }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  id={`tab-${key}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`panel-${key}`}
                  onClick={() => setParams({ tab: key }, { replace: true })}
                  className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon size={20} />
                  <span className="flex-1 text-left">{label}</span>
                  {dirty[key] && <span className="h-2 w-2 rounded-full bg-amber-600" aria-label="Unsaved changes" />}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="min-w-0">
          <div id="panel-profile" role="tabpanel" aria-labelledby="tab-profile" hidden={tab !== 'profile'} className="space-y-6">
            <AccountCard
              user={user}
              roleLabel={roleLabel}
              facts={facts}
              onRequestChange={() =>
                showToast('Your change request was sent to the admin team. They will reply by email within 2 working days.', 'info')
              }
            />
            <ProfileForm initialValues={profileDefaults} email={user.email} onDirtyChange={onProfileDirty} />
          </div>

          <div id="panel-security" role="tabpanel" aria-labelledby="tab-security" hidden={tab !== 'security'} className="space-y-6">
            <PasswordForm currentPassword={password} onChanged={setPassword} />
            <SessionsCard sessions={sessions} onSignOut={signOutSession} onSignOutOthers={signOutOthers} />

            <section aria-label="Danger zone" className="rounded-xl border border-rose-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">Deactivate account</h2>
              <p className="mt-1 text-sm text-slate-500">
                Hide your business and listings from TextileLink. Complete or cancel any open orders first.
              </p>
              <Button variant="danger" icon={Ban} className="mt-5" onClick={() => setDeactivateOpen(true)}>
                Deactivate account
              </Button>
            </section>
          </div>

          <div
            id="panel-notifications"
            role="tabpanel"
            aria-labelledby="tab-notifications"
            hidden={tab !== 'notifications'}
            className="space-y-6"
          >
            <NotificationPrefs events={events} initialPrefs={prefsDefaults} onDirtyChange={onPrefsDirty} />
          </div>
        </div>
      </div>

      {deactivateOpen && <DeactivateModal name={user.name} onClose={closeDeactivate} onConfirm={deactivate} />}
    </div>
  );
}

Settings.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    initials: PropTypes.string.isRequired,
    businessType: PropTypes.string.isRequired,
  }).isRequired,
};