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
  UserCheck,
  X,
} from 'lucide-react';
import Logo from '../ui/Logo';
import Badge from '../ui/Badge';
import { mockPendingSellers } from '../../data/mockData';

const BUSINESS = ['FACTORY', 'WHOLESALER', 'SHOP'];

const BUSINESS_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: BUSINESS },
  { to: '/marketplace', label: 'Marketplace', icon: Store, roles: BUSINESS },
  { to: '/listings', label: 'My Listings', icon: Package, roles: ['FACTORY', 'WHOLESALER'] },
  { to: '/orders', label: 'Orders', icon: ShoppingCart, roles: BUSINESS },
  { to: '/negotiations', label: 'Negotiations', icon: Scale, count: 2, roles: BUSINESS },
  { to: '/messages', label: 'Messages', icon: MessageSquare, count: 3, roles: BUSINESS },
  { to: '/reviews', label: 'Reviews', icon: Star, roles: BUSINESS },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/verification', label: 'Seller verification', icon: UserCheck, count: mockPendingSellers.length },
];

const ROLE_LABELS = {
  FACTORY: 'Verified seller',
  WHOLESALER: 'Verified wholesaler',
  SHOP: 'Verified buyer',
  ADMIN: 'Platform administrator',
};

function navClass({ isActive }) {
  return `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;
}

/**
 * Application sidebar. Fixed on desktop, slide-over drawer on mobile. Navigation depends on the user's role.
 * @param {{ open: boolean, onClose: Function, user: { name: string, status: string, role: string } }} props
 */
export default function Sidebar({ open, onClose, user }) {
  const isAdmin = user.role === 'ADMIN';
  const items = isAdmin ? ADMIN_NAV : BUSINESS_NAV.filter((item) => item.roles.includes(user.role));

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={onClose} aria-hidden="true" />}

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
            {isAdmin ? 'Administration' : 'Workspace'}
          </p>
          {items.map(({ to, label, icon: Icon, count, end }) => (
            <NavLink key={to} to={to} end={end} className={navClass}>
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
          <NavLink to={isAdmin ? '/admin/settings' : '/settings'} className={navClass}>
            <Settings size={20} />
            Settings
          </NavLink>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-600" />
              <p className="text-sm font-semibold text-slate-900">{ROLE_LABELS[user.role] || 'Member'}</p>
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
    role: PropTypes.string.isRequired,
  }).isRequired,
};