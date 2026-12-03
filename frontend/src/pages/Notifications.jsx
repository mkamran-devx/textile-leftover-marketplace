import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, CheckCheck, CheckCircle2, Search, SearchX, Settings, Trash2, Undo2 } from 'lucide-react';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import NotificationItem from '../components/notifications/NotificationItem';
import { useNotifications } from '../context/NotificationsContext';
import { groupByDay } from '../utils/chat';
import { NOTIFICATION_TYPES, ROLE_TYPES } from '../utils/notifications';

const TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'UNREAD', label: 'Unread' },
];

const UNDO_WINDOW = 6000;

export default function Notifications() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { role, items, unreadCount, dispatch } = useNotifications();
  const undoTimer = useRef(null);

  const isAdmin = role === 'ADMIN';
  const base = isAdmin ? '/admin' : '';
  const types = isAdmin ? ROLE_TYPES.admin : ROLE_TYPES.seller;

  const [tab, setTab] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [query, setQuery] = useState('');
  const [clearOpen, setClearOpen] = useState(false);
  const [removed, setRemoved] = useState(null);

  useEffect(() => () => clearTimeout(undoTimer.current), []);

  const closeClear = useCallback(() => setClearOpen(false), []);

  const readCount = items.length - unreadCount;

  const typeCounts = useMemo(
    () =>
      types.map((key) => ({
        key,
        total: items.filter((item) => item.type === key).length,
        unread: items.filter((item) => item.type === key && !item.read).length,
      })),
    [items, types]
  );

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (tab === 'UNREAD' && item.read) return false;
        if (type !== 'ALL' && item.type !== type) return false;
        if (term && !`${item.title} ${item.text}`.toLowerCase().includes(term)) return false;
        return true;
      })
      .sort((a, b) => b.time - a.time);
  }, [items, tab, type, query]);

  const groups = useMemo(() => groupByDay(visible), [visible]);
  const isFiltered = type !== 'ALL' || Boolean(query.trim());

  const clearFilters = () => {
    setType('ALL');
    setQuery('');
    setTab('ALL');
  };

  const open = (item) => {
    dispatch({ type: 'MARK_READ', id: item.id });
    navigate(item.link);
  };

  const toggleRead = (item) => {
    dispatch({ type: item.read ? 'MARK_UNREAD' : 'MARK_READ', id: item.id });
  };

  const remove = (item) => {
    dispatch({ type: 'DELETE', id: item.id });
    clearTimeout(undoTimer.current);
    setRemoved(item);
    undoTimer.current = setTimeout(() => setRemoved(null), UNDO_WINDOW);
  };

  const undo = () => {
    if (!removed) return;
    dispatch({ type: 'RESTORE', item: removed });
    clearTimeout(undoTimer.current);
    setRemoved(null);
    showToast('Notification restored.', 'success');
  };

  const markAllRead = () => {
    dispatch({ type: 'MARK_ALL_READ' });
    showToast('All notifications marked as read.', 'success');
  };

  const clearRead = () => {
    dispatch({ type: 'CLEAR_READ' });
    setClearOpen(false);
    setRemoved(null);
    showToast(`${readCount} read ${readCount === 1 ? 'notification' : 'notifications'} cleared.`, 'info');
  };

  let empty = {
    icon: BellOff,
    title: 'You have no notifications',
    description: 'Orders, offers, messages and platform updates will appear here as they happen.',
    action: { label: 'Go to dashboard', onClick: () => navigate(isAdmin ? '/admin' : '/dashboard') },
  };
  if (isFiltered) {
    empty = {
      icon: SearchX,
      title: 'No notifications match your filters',
      description: 'Try a different search term or category, or clear the filters to see everything.',
      action: { label: 'Clear filters', onClick: clearFilters },
    };
  } else if (tab === 'UNREAD' && items.length > 0) {
    empty = {
      icon: CheckCircle2,
      title: 'You are all caught up',
      description: 'There is nothing unread right now. Read notifications stay in your history until you clear them.',
      action: { label: 'Show all notifications', onClick: () => setTab('ALL') },
    };
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500">
            {unreadCount > 0
              ? `You have ${unreadCount} unread ${unreadCount === 1 ? 'notification' : 'notifications'}.`
              : 'You are all caught up. New activity will appear here.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" icon={Trash2} onClick={() => setClearOpen(true)} disabled={readCount === 0}>
            Clear read
          </Button>
          <Button icon={CheckCheck} onClick={markAllRead} disabled={unreadCount === 0}>
            Mark all as read
          </Button>
        </div>
      </div>

      {removed && (
        <div
          role="status"
          className="mb-4 flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
        >
          <p className="min-w-0 truncate text-sm text-slate-700">
            Deleted <span className="font-semibold text-slate-900">{removed.title}</span>
          </p>
          <Button variant="ghost" size="sm" icon={Undo2} onClick={undo} className="shrink-0">
            Undo
          </Button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <section aria-label="Notifications list" className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="flex flex-col gap-4 p-6 pb-4">
            <div className="flex gap-2" role="tablist" aria-label="Filter notifications">
              {TABS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    tab === key ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      tab === key ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {key === 'ALL' ? items.length : unreadCount}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search notifications"
                  aria-label="Search notifications"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="notification-type" className="sr-only">
                  Filter by category
                </label>
                <select
                  id="notification-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-transparent focus:ring-2 focus:ring-indigo-500 sm:w-48"
                >
                  <option value="ALL">All categories</option>
                  {types.map((key) => (
                    <option key={key} value={key}>
                      {NOTIFICATION_TYPES[key].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {visible.length > 0 ? (
            <div>
              {groups.map((group) => (
                <section key={group.key} aria-label={group.label}>
                  <h2 className="border-y border-slate-200 bg-slate-50 px-6 py-2 text-xs font-medium uppercase tracking-wider text-slate-500">
                    {group.label}
                  </h2>
                  <ul className="divide-y divide-slate-100">
                    {group.items.map((item) => (
                      <NotificationItem key={item.id} notification={item} onOpen={open} onToggleRead={toggleRead} onRemove={remove} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="border-t border-slate-200">
              <EmptyState
                bordered={false}
                icon={empty.icon}
                title={empty.title}
                description={empty.description}
                action={empty.action}
              />
            </div>
          )}
        </section>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <section aria-label="Browse by category" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Browse by category</h2>
            <p className="mt-1 text-sm text-slate-500">Jump to one kind of activity.</p>
            <ul className="mt-4 space-y-1">
              {typeCounts.map(({ key, total, unread }) => {
                const meta = NOTIFICATION_TYPES[key];
                const Icon = meta.icon;
                const active = type === key;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => setType(active ? 'ALL' : key)}
                      aria-pressed={active}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        active ? 'bg-indigo-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.tone}`}>
                        <Icon size={16} />
                      </span>
                      <span className={`flex-1 text-sm font-medium ${active ? 'text-indigo-700' : 'text-slate-700'}`}>{meta.label}</span>
                      {unread > 0 && (
                        <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-indigo-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                          {unread}
                        </span>
                      )}
                      <span className="w-6 text-right text-xs tabular-nums text-slate-500">{total}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-label="Notification preferences" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Bell size={16} />
              </span>
              <h2 className="text-lg font-semibold text-slate-900">Too many alerts?</h2>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Choose which events reach you by email, in the app or by SMS, or pause everything for a while.
            </p>
            <Button
              variant="secondary"
              fullWidth
              icon={Settings}
              className="mt-4"
              onClick={() => navigate(`${base}/settings?tab=notifications`)}
            >
              Manage preferences
            </Button>
          </section>
        </aside>
      </div>

      {clearOpen && (
        <Modal
          title="Clear read notifications?"
          description="Unread notifications are kept."
          onClose={closeClear}
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={closeClear}>
                Keep them
              </Button>
              <Button variant="danger" icon={Trash2} onClick={clearRead}>
                Clear {readCount}
              </Button>
            </>
          }
        >
          <p className="text-sm text-slate-700">
            {readCount} read {readCount === 1 ? 'notification' : 'notifications'} will be permanently removed from your history.
          </p>
        </Modal>
      )}
    </div>
  );
}