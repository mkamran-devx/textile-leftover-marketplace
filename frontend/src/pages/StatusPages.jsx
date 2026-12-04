import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BellRing, Check, Copy, LayoutDashboard, Lock, RefreshCw, ServerCrash, Settings, WifiOff, Wrench } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import StatusPage from '../components/ui/StatusPage';
import { useToast } from '../components/ui/Toast';
import useOnlineStatus from '../hooks/useOnlineStatus';

function goBack(navigate) {
  if (window.history.length > 1) navigate(-1);
  else navigate('/');
}

/**
 * Small white card used for supporting details under a status message.
 * @param {{ title: string, children: React.ReactNode }} props
 */
function InfoCard({ title, children }) {
  return (
    <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm">
      <h2 className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

InfoCard.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

/**
 * Bulleted list of short sentences.
 * @param {{ items: string[] }} props
 */
function BulletList({ items }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
          {item}
        </li>
      ))}
    </ul>
  );
}

BulletList.propTypes = {
  items: PropTypes.arrayOf(PropTypes.string).isRequired,
};

export function Forbidden() {
  const navigate = useNavigate();

  return (
    <StatusPage
      code="403"
      icon={Lock}
      tone="amber"
      title="You do not have access to this page"
      description="This area is not available to your account right now. Your role or verification status may not allow it."
      actions={[
        { label: 'Go back', icon: ArrowLeft, variant: 'secondary', onClick: () => goBack(navigate) },
        { label: 'Check verification status', icon: Settings, onClick: () => navigate('/settings') },
      ]}
    >
      <InfoCard title="Why am I seeing this?">
        <BulletList
          items={[
            'Platform administration pages need an administrator login.',
            'Publishing listings needs an approved NTN and CNIC verification.',
            'Your account may have been suspended. Contact the admin team to appeal.',
          ]}
        />
      </InfoCard>
    </StatusPage>
  );
}

export function ServerError() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const timer = useRef(null);
  const [errorId] = useState(() => `ERR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
  const [attempts, setAttempts] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Simulated retry: the first attempt fails, the second succeeds.
  const retry = () => {
    setLoading(true);
    timer.current = setTimeout(() => {
      setLoading(false);
      if (attempts >= 1) {
        showToast('We are back. Taking you to your dashboard.', 'success');
        navigate('/dashboard');
        return;
      }
      setAttempts((count) => count + 1);
      showToast('The server is still not responding. Please try once more.', 'error');
    }, 1000);
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(errorId);
      showToast('Error reference copied to your clipboard.', 'success');
    } catch {
      showToast('Could not copy automatically. Select the reference and copy it manually.', 'error');
    }
  };

  return (
    <StatusPage
      code="500"
      icon={ServerCrash}
      tone="rose"
      title="Something went wrong on our side"
      description="We could not complete your request. Your data is safe. Try again in a moment, and share the reference below if the problem continues."
      actions={[
        { label: attempts > 0 ? 'Try again' : 'Reload page', icon: RefreshCw, loading, onClick: retry },
        { label: 'Go to dashboard', icon: LayoutDashboard, variant: 'secondary', onClick: () => navigate('/dashboard') },
      ]}
    >
      <InfoCard title="Error reference">
        <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-4 py-3">
          <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">{errorId}</span>
          <Button variant="ghost" size="sm" icon={Copy} onClick={copyId}>
            Copy
          </Button>
        </div>
        <p className="mt-3 text-sm text-slate-500">Quote this reference when you contact support so we can find the exact request.</p>
      </InfoCard>
    </StatusPage>
  );
}

export function Offline() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const online = useOnlineStatus();

  const check = () => {
    if (navigator.onLine) {
      showToast('Your connection is back.', 'success');
      goBack(navigate);
    } else {
      showToast('Still offline. Check your Wi-Fi or mobile data.', 'error');
    }
  };

  return (
    <StatusPage
      icon={WifiOff}
      tone="amber"
      title={online ? 'Your connection is back' : 'You are offline'}
      description={
        online
          ? 'TextileLink can reach the internet again. You can pick up where you left off.'
          : 'TextileLink cannot reach the internet. Orders, offers and messages will update as soon as you reconnect.'
      }
      actions={[
        { label: online ? 'Continue' : 'Check connection', icon: RefreshCw, onClick: check },
        { label: 'Go to dashboard', icon: LayoutDashboard, variant: 'secondary', onClick: () => navigate('/dashboard') },
      ]}
    >
      <InfoCard title="Things to try">
        <BulletList
          items={['Check that Wi-Fi or mobile data is switched on.', 'Move closer to your router or switch networks.', 'Reload this page once you are back online.']}
        />
      </InfoCard>
    </StatusPage>
  );
}

const SERVICES = ['Marketplace and search', 'Orders and delivery tracking', 'Chat and AI negotiation', 'Seller verification'];

export function Maintenance() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [notify, setNotify] = useState(false);

  const toggleNotify = () => {
    setNotify((value) => !value);
    showToast(notify ? 'We will not email you about this maintenance.' : 'Done. We will email you as soon as TextileLink is back.', 'success');
  };

  return (
    <StatusPage
      icon={Wrench}
      title="TextileLink is getting an upgrade"
      description="We are upgrading our servers to make the marketplace faster. We expect to be back by 4 AM PKT on 7 December 2026."
      actions={[
        { label: notify ? 'We will email you' : 'Notify me when it is back', icon: notify ? Check : BellRing, onClick: toggleNotify },
        { label: 'Refresh status', icon: RefreshCw, variant: 'secondary', onClick: () => showToast('Maintenance is still in progress.', 'info') },
      ]}
    >
      <InfoCard title="Service status">
        <ul className="divide-y divide-slate-100">
          {SERVICES.map((service) => (
            <li key={service} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <span className="text-sm text-slate-700">{service}</span>
              <Badge status="PENDING" label="Under maintenance" />
            </li>
          ))}
        </ul>
        <Button variant="ghost" size="sm" className="mt-4" onClick={() => navigate('/')}>
          Back to sign in
        </Button>
      </InfoCard>
    </StatusPage>
  );
}