import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Package,
  Scale,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  X,
} from 'lucide-react';
import Logo from '../ui/logo';
import Badge from '../ui/Badge';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/marketplace', label: 'Marketplace', icon: Store },
  { to: '/listings', label: 'My Listings', icon: Package },
  { to: '/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/negotiations', label: 'Negotiations', icon: Scale, count: 2 },
  { to: '/messages', label: 'Messages', icon: MessageSquare, count: 3 },
  { to: '/reviews', label: 'Reviews', icon: Star },
];

function navClass({ isActive }) {
  return `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;
}

/**
 * Application sidebar. Fixed on desktop, slide-over drawer on mobile.
 * @param {{ open: boolean, onClose: Function, user: { name: string, status: string } }} props
 */
export default function Sidebar({ open, onClose, user }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <Logo size="md" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
            Workspace
          </p>
          {NAV_ITEMS.map(({ to, label, icon: Icon, count }) => (
            <NavLink key={to} to={to} className={navClass}>
              <Icon size={20} />
              <span className="flex-1">{label}</span>
              {count ? (
                <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-indigo-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                  {count}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-3 border-t border-slate-200 p-3">
          <NavLink to="/settings" className={navClass}>
            <Settings size={20} />
            Settings
          </NavLink>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-600" />
              <p className="text-sm font-semibold text-slate-900">Verified seller</p>
            </div>
            <p className="mt-1 truncate text-xs text-slate-500">{user.name}</p>
            <Badge status={user.status} className="mt-2" />
          </div>
        </div>
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  user: PropTypes.shape({
    name: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
  }).isRequired,
};