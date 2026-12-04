import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Ban,
  BellOff,
  CloudOff,
  Clock,
  Compass,
  Heart,
  Lock,
  MessageSquare,
  Package,
  Plus,
  Scale,
  SearchX,
  ServerCrash,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Wrench,
  WifiOff,
} from 'lucide-react';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';

const TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'LISTS', label: 'Lists and results' },
  { key: 'ERRORS', label: 'Errors and access' },
];

const FULL_PAGES = [
  { code: '404', title: 'Page not found', to: '/this-page-does-not-exist', icon: Compass },
  { code: '403', title: 'No access', to: '/403', icon: Lock },
  { code: '500', title: 'Server error', to: '/500', icon: ServerCrash },
  { code: 'Offline', title: 'No connection', to: '/offline', icon: WifiOff },
  { code: 'Upgrade', title: 'Maintenance', to: '/maintenance', icon: Wrench },
];

export default function EmptyStates() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [tab, setTab] = useState('ALL');

  const browse = { label: 'Browse marketplace', icon: Store, onClick: () => navigate('/marketplace') };

  const states = useMemo(
    () => [
      {
        id: 'listings',
        group: 'LISTS',
        where: 'My Listings',
        icon: Package,
        title: 'You have not listed any stock yet',
        description: 'Publish your first surplus roll or cut length so verified buyers can find it and start ordering.',
        action: { label: 'Create listing', icon: Plus, onClick: () => navigate('/listings/new') },
      },
      {
        id: 'search',
        group: 'LISTS',
        where: 'Marketplace search',
        icon: SearchX,
        title: 'No listings match your search',
        description: 'Try a different fabric name, widen the price range, or clear your filters to see everything available.',
        action: { label: 'Clear search and filters', onClick: () => showToast('Search and filters cleared.', 'info') },
      },
      {
        id: 'orders',
        group: 'LISTS',
        where: 'Orders',
        icon: ShoppingCart,
        title: 'No orders yet',
        description: 'Orders appear here the moment a buyer checks out one of your listings.',
        action: browse,
      },
      {
        id: 'messages',
        group: 'LISTS',
        where: 'Message inbox',
        icon: MessageSquare,
        title: 'No conversations yet',
        description: 'Message a seller from any listing and the conversation will appear here.',
        action: browse,
      },
      {
        id: 'notifications',
        group: 'LISTS',
        where: 'Notifications',
        icon: BellOff,
        title: 'You have no notifications',
        description: 'Orders, offers, messages and platform updates will appear here as they happen.',
        action: { label: 'Go to dashboard', onClick: () => navigate('/dashboard') },
      },
      {
        id: 'reviews',
        group: 'LISTS',
        where: 'Reviews',
        icon: Star,
        title: 'No reviews yet',
        description: 'Reviews appear after a buyer completes an order and rates it. Keep orders moving to collect your first ones.',
        action: { label: 'View your orders', onClick: () => navigate('/orders') },
      },
      {
        id: 'negotiations',
        group: 'LISTS',
        where: 'AI negotiation',
        icon: Scale,
        title: 'No active negotiations',
        description: 'Tap AI Negotiate on any listing to agree on a bulk price through offers and counter-offers.',
        action: browse,
      },
      {
        id: 'saved',
        group: 'LISTS',
        where: 'Saved listings',
        icon: Heart,
        title: 'Nothing saved yet',
        description: 'Tap the heart on a listing to shortlist it and compare prices later.',
        action: browse,
      },
      {
        id: 'verification',
        group: 'LISTS',
        where: 'Admin verification',
        icon: ShieldCheck,
        title: 'No applications waiting',
        description: 'You are all caught up. New seller applications appear here as soon as they are submitted.',
        action: { label: 'Open platform overview', onClick: () => navigate('/admin') },
      },
      {
        id: 'load',
        group: 'ERRORS',
        where: 'Any data table or list',
        icon: CloudOff,
        title: 'We could not load this list',
        description: 'Something interrupted the request. Your data is safe, so try loading it again.',
        action: { label: 'Try again', onClick: () => showToast('Still unable to load. Please try again shortly.', 'error') },
      },
      {
        id: 'offline',
        group: 'ERRORS',
        where: 'Chat and negotiation',
        icon: WifiOff,
        title: 'You are offline',
        description: 'Messages and offers will send as soon as your connection returns.',
        action: { label: 'Check connection', onClick: () => showToast(navigator.onLine ? 'Your connection is back.' : 'Still offline. Check your Wi-Fi or mobile data.', navigator.onLine ? 'success' : 'error') },
      },
      {
        id: 'verify',
        group: 'ERRORS',
        where: 'Create listing',
        icon: Lock,
        title: 'Verification required to publish',
        description: 'An admin must approve your NTN and CNIC documents before your listings can go live.',
        action: { label: 'Check verification status', onClick: () => navigate('/settings') },
      },
      {
        id: 'suspended',
        group: 'ERRORS',
        where: 'Seller account',
        icon: Ban,
        title: 'Your seller account is suspended',
        description: 'Your listings are hidden from the marketplace. Contact the admin team to appeal the decision.',
        action: { label: 'Contact support', onClick: () => showToast('Your message was sent to support@textilelink.pk.', 'success') },
      },
      {
        id: 'pending',
        group: 'ERRORS',
        where: 'New seller dashboard',
        icon: Clock,
        title: 'Your application is under review',
        description: 'We usually verify new sellers within 2 working days. You will be emailed as soon as there is a decision.',
        action: { label: 'View application status', onClick: () => navigate('/settings') },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const counts = {
    ALL: states.length,
    LISTS: states.filter((item) => item.group === 'LISTS').length,
    ERRORS: states.filter((item) => item.group === 'ERRORS').length,
  };
  const visible = tab === 'ALL' ? states : states.filter((item) => item.group === tab);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Empty and error states</h1>
        <p className="mt-1 text-sm text-slate-500">
          Every place TextileLink can run out of data or hit a problem, with a clear next step for the user.
        </p>
      </div>

      <section aria-label="Full-page states" className="mb-8">
        <h2 className="text-xl font-semibold text-slate-900">Full-page states</h2>
        <p className="mt-1 text-sm text-slate-500">Open each one to see the complete screen.</p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {FULL_PAGES.map(({ code, title, to, icon: Icon }) => (
            <li key={to} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Icon size={20} />
              </span>
              <p className="mt-3 text-xs font-medium uppercase tracking-wider text-slate-500">{code}</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{title}</p>
              <Button variant="secondary" size="sm" fullWidth className="mt-4" onClick={() => navigate(to)}>
                Open
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="In-page states">
        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">In-page states</h2>
            <p className="mt-1 text-sm text-slate-500">Shown inside a screen when a list, table or action has nothing to display.</p>
          </div>
          <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="Filter states">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  tab === key ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    tab === key ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {counts[key]}
                </span>
              </button>
            ))}
          </div>
        </div>

        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((item) => (
            <li key={item.id} className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
              <p className="border-b border-slate-100 px-6 py-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                {item.where}
              </p>
              <EmptyState
                bordered={false}
                compact
                icon={item.icon}
                title={item.title}
                description={item.description}
                action={item.action}
                className="flex-1"
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}