import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, ChevronDown, LogOut, Menu, Search, UserCog } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { useToast } from '../ui/Toast';
import { useNotifications } from '../../context/NotificationsContext';
import { NOTIFICATION_TYPES, timeAgo } from '../../utils/notifications';

const DROPDOWN_LIMIT = 5;

function useDismiss(ref, active, onDismiss) {
  useEffect(() => {
    if (!active) return undefined;
    const onDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onDismiss();
    };
    const onKey = (event) => {
      if (event.key === 'Escape') onDismiss();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, active, onDismiss]);
}

/**
 * Top bar with search, notifications and account menu. Search scope and links depend on the user's role.
 * @param {{ user: { name: string, initials: string, role: string }, onMenuClick: Function }} props
 */
export default function Navbar({ user, onMenuClick }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { items, unreadCount, dispatch } = useNotifications();
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const notifRef = useRef(null);
  const userRef = useRef(null);

  const isAdmin = user.role === 'ADMIN';
  const base = isAdmin ? '/admin' : '';
  const searchPath = isAdmin ? '/admin/verification' : '/marketplace';

  const latest = useMemo(() => [...items].sort((a, b) => b.time - a.time).slice(0, DROPDOWN_LIMIT), [items]);

  const closeNotif = useCallback(() => setNotifOpen(false), []);
  const closeUser = useCallback(() => setUserOpen(false), []);
  useDismiss(notifRef, notifOpen, closeNotif);
  useDismiss(userRef, userOpen, closeUser);

  const handleSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    if (!term) {
      showToast(
        isAdmin ? 'Type an applicant name, NTN or application ID to search.' : 'Type a fabric, seller or order ID to search.',
        'info'
      );
      return;
    }
    navigate(`${searchPath}?q=${encodeURIComponent(term)}`);
  };

  const openNotification = (item) => {
    dispatch({ type: 'MARK_READ', id: item.id });
    setNotifOpen(false);
    if (item.link) navigate(item.link);
  };

  const markAllRead = () => {
    dispatch({ type: 'MARK_ALL_READ' });
    showToast('All notifications marked as read.', 'success');
  };

  const signOut = () => {
    setUserOpen(false);
    showToast('You have been signed out.', 'info');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
      >
        <Menu size={20} />
      </button>

      <form onSubmit={handleSearch} className="relative hidden max-w-md flex-1 sm:block" role="search">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isAdmin ? 'Search applicants, NTN, application ID' : 'Search fabrics, sellers, orders'}
          aria-label="Search"
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
        />
      </form>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(searchPath)}
          aria-label={isAdmin ? 'Search applications' : 'Search marketplace'}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:hidden"
        >
          <Search size={20} />
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setUserOpen(false);
            }}
            aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
            aria-expanded={notifOpen}
            className="relative rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 inline-flex min-w-[1rem] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold leading-4 text-white ring-2 ring-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg sm:w-96">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">
                  Notifications
                  {unreadCount > 0 && <span className="ml-2 text-xs font-medium text-slate-500">{unreadCount} unread</span>}
                </p>
                <button
                  type="button"
                  onClick={markAllRead}
                  disabled={unreadCount === 0}
                  className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-slate-400"
                >
                  Mark all as read
                </button>
              </div>

              {latest.length > 0 ? (
                <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
                  {latest.map((item) => {
                    const type = NOTIFICATION_TYPES[item.type];
                    const Icon = type.icon;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => openNotification(item)}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 focus:outline-none focus-visible:bg-slate-50 ${
                            item.read ? '' : 'bg-indigo-50/50'
                          }`}
                        >
                          <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${type.tone}`}>
                            <Icon size={16} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-sm text-slate-900 ${item.read ? 'font-medium' : 'font-semibold'}`}>
                              {item.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-slate-500">{timeAgo(item.time)}</span>
                          </span>
                          {!item.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-600" aria-label="Unread" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="flex flex-col items-center px-6 py-10 text-center">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <BellOff size={20} />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-slate-900">No notifications</p>
                  <p className="mt-1 text-sm text-slate-500">New activity will show up here.</p>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false);
                  navigate(`${base}/notifications`);
                }}
                className="w-full border-t border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>

        <div ref={userRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setUserOpen((o) => !o);
              setNotifOpen(false);
            }}
            aria-expanded={userOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Avatar initials={user.initials} name={user.name} size="sm" tone="solid" />
            <span className="hidden text-left md:block">
              <span className="block text-sm font-semibold leading-tight text-slate-900">{user.name}</span>
              <span className="block text-xs capitalize text-slate-500">{user.role.toLowerCase()}</span>
            </span>
            <ChevronDown size={16} className="hidden text-slate-400 md:block" />
          </button>

          {userOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setUserOpen(false);
                  navigate(`${base}/settings`);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <UserCog size={16} />
                Profile and settings
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={signOut}
                className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

Navbar.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string.isRequired,
    initials: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
  }).isRequired,
  onMenuClick: PropTypes.func.isRequired,
};