import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { Bell, BellDot, BellOff, CheckCheck, CheckCircle2, Trash2 } from 'lucide-react';
import { useToast } from '../ui/Toast';
import { useNotifications } from '../../context/NotificationsContext';
import { NOTIFICATION_TYPES, timeAgo } from '../../utils/notifications';

const LIMIT = 5;
const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'UNREAD', label: 'Unread' },
];

/**
 * Bell button with unread badge and a dropdown of the latest notifications.
 * @param {{ basePath: string }} props `basePath` is '' for businesses and '/admin' for admins.
 */
export default function NotificationDropdown({ basePath }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { items, unreadCount, dispatch } = useNotifications();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('ALL');
  const rootRef = useRef(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) close();
    };
    const onKey = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const visible = useMemo(
    () =>
      items
        .filter((item) => filter === 'ALL' || !item.read)
        .sort((a, b) => b.time - a.time)
        .slice(0, LIMIT),
    [items, filter]
  );

  const markRead = (item) => {
    dispatch({ type: 'MARK_READ', id: item.id });
    showToast('Marked as read', 'success');
  };

  const openItem = (item) => {
    dispatch({ type: 'MARK_READ', id: item.id });
    close();
    if (item.link) navigate(item.link);
  };

  const markAllRead = () => {
    dispatch({ type: 'MARK_ALL_READ' });
    showToast('All notifications marked as read', 'success');
  };

  const clearAll = () => {
    dispatch({ type: 'CLEAR_ALL' });
    setFilter('ALL');
    showToast('All notifications cleared', 'info');
  };

  const BellIcon = unreadCount > 0 ? BellDot : Bell;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
        className="relative rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <BellIcon size={20} />
        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 inline-flex min-w-[1rem] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold leading-4 text-white ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-4 top-16 z-50 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96">
          <div className="sticky top-0 z-10 border-b border-slate-200 bg-white px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900">Notifications</p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={markAllRead}
                  disabled={unreadCount === 0}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-slate-400"
                >
                  <CheckCheck size={16} />
                  Mark all as read
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={items.length === 0}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 transition hover:text-rose-700 disabled:cursor-not-allowed disabled:text-slate-400"
                >
                  <Trash2 size={16} />
                  Clear all
                </button>
              </div>
            </div>
            <div className="mt-3 flex gap-2" role="tablist" aria-label="Filter notifications">
              {FILTERS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={filter === key}
                  onClick={() => setFilter(key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    filter === key ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {label}
                  <span className="tabular-nums">{key === 'ALL' ? items.length : unreadCount}</span>
                </button>
              ))}
            </div>
          </div>

          {visible.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {visible.map((item) => {
                const type = NOTIFICATION_TYPES[item.type] || NOTIFICATION_TYPES.SYSTEM;
                const Icon = type.icon;
                return (
                  <li key={item.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => openItem(item)}
                      className={`flex w-full cursor-pointer gap-3 p-3 text-left transition hover:bg-slate-50 focus:outline-none focus-visible:bg-slate-50 ${
                        item.read ? 'opacity-60' : ''
                      }`}
                    >
                      <span
                        className={`mt-2 h-2 w-2 shrink-0 rounded-full ${item.read ? 'bg-transparent' : 'bg-blue-600'}`}
                        aria-label={item.read ? undefined : 'Unread'}
                      />
                      <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${type.tone}`}>
                        <Icon size={16} />
                      </span>
                      <span className="min-w-0 flex-1 pb-5">
                        <span
                          className={`block truncate text-sm ${
                            item.read ? 'font-normal text-slate-700' : 'font-semibold text-slate-900'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-sm text-slate-500">{item.text}</span>
                        <span className="mt-1 block text-xs tabular-nums text-slate-500">{timeAgo(item.time)}</span>
                      </span>
                    </button>
                    {!item.read && (
                      <button
                        type="button"
                        onClick={() => markRead(item)}
                        className="absolute bottom-2.5 right-3 rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-indigo-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
                      >
                        Mark as read
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                {items.length === 0 ? <BellOff size={24} /> : <CheckCircle2 size={24} />}
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                {items.length === 0 ? "You're all caught up!" : 'No unread notifications'}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {items.length === 0
                  ? 'New orders, offers and messages will appear here.'
                  : 'Switch to All to see earlier notifications.'}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              close();
              navigate(`${basePath}/notifications`);
            }}
            className="w-full border-t border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
}

NotificationDropdown.propTypes = {
  basePath: PropTypes.string.isRequired,
};