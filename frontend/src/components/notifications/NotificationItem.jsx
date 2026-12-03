import PropTypes from 'prop-types';
import { ArrowRight, Mail, MailOpen, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import { NOTIFICATION_TYPES, timeAgo } from '../../utils/notifications';

/**
 * One row in the notifications list.
 * @param {{
 *  notification: { id: string, type: string, title: string, text: string, time: number, read: boolean, link?: string, linkLabel?: string },
 *  onOpen: (notification: object) => void,
 *  onToggleRead: (notification: object) => void,
 *  onRemove: (notification: object) => void
 * }} props
 */
export default function NotificationItem({ notification, onOpen, onToggleRead, onRemove }) {
  const type = NOTIFICATION_TYPES[notification.type];
  const Icon = type.icon;
  const unread = !notification.read;

  return (
    <li className={`flex items-start gap-4 px-6 py-4 transition hover:bg-slate-50 ${unread ? 'bg-indigo-50/40' : ''}`}>
      <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${type.tone}`}>
        <Icon size={20} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className={`text-sm text-slate-900 ${unread ? 'font-bold' : 'font-semibold'}`}>{notification.title}</p>
          {unread && <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-600" aria-label="Unread" />}
        </div>
        <p className="mt-1 text-sm text-slate-700">{notification.text}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500">{type.label}</span>
          <span className="text-xs tabular-nums text-slate-500">{timeAgo(notification.time)}</span>
          {notification.link && (
            <Button variant="secondary" size="sm" icon={ArrowRight} iconPosition="right" onClick={() => onOpen(notification)}>
              {notification.linkLabel || 'Open'}
            </Button>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onToggleRead(notification)}
          aria-label={unread ? `Mark "${notification.title}" as read` : `Mark "${notification.title}" as unread`}
          title={unread ? 'Mark as read' : 'Mark as unread'}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          {unread ? <MailOpen size={16} /> : <Mail size={16} />}
        </button>
        <button
          type="button"
          onClick={() => onRemove(notification)}
          aria-label={`Delete "${notification.title}"`}
          title="Delete"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  );
}

NotificationItem.propTypes = {
  notification: PropTypes.shape({
    id: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
    time: PropTypes.number.isRequired,
    read: PropTypes.bool.isRequired,
    link: PropTypes.string,
    linkLabel: PropTypes.string,
  }).isRequired,
  onOpen: PropTypes.func.isRequired,
  onToggleRead: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
};