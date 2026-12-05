import {
  AlertTriangle,
  FileText,
  Megaphone,
  MessageSquare,
  Scale,
  ShoppingCart,
  Star,
  TrendingUp,
  UserCheck,
} from 'lucide-react';

export const NOTIFICATION_TYPES = {
  ORDER: { label: 'Orders', icon: ShoppingCart, tone: 'bg-indigo-50 text-indigo-600' },
  OFFER: { label: 'Price offers', icon: Scale, tone: 'bg-indigo-50 text-indigo-600' },
  MESSAGE: { label: 'Messages', icon: MessageSquare, tone: 'bg-blue-50 text-blue-600' },
  REVIEW: { label: 'Reviews', icon: Star, tone: 'bg-amber-50 text-amber-600' },
  STOCK: { label: 'Stock alerts', icon: AlertTriangle, tone: 'bg-rose-50 text-rose-600' },
  APPLICATION: { label: 'Applications', icon: UserCheck, tone: 'bg-indigo-50 text-indigo-600' },
  DOCUMENT: { label: 'Documents', icon: FileText, tone: 'bg-blue-50 text-blue-600' },
  DISPUTE: { label: 'Delivery issues', icon: AlertTriangle, tone: 'bg-rose-50 text-rose-600' },
  SUMMARY: { label: 'Summaries', icon: TrendingUp, tone: 'bg-emerald-50 text-emerald-600' },
  SYSTEM: { label: 'Platform', icon: Megaphone, tone: 'bg-slate-100 text-slate-600' },
};

export const ROLE_TYPES = {
  seller: ['ORDER', 'OFFER', 'MESSAGE', 'REVIEW', 'STOCK', 'SYSTEM'],
  admin: ['APPLICATION', 'DOCUMENT', 'DISPUTE', 'SUMMARY', 'SYSTEM'],
};

/** Relative time such as "12 min ago", "Yesterday" or "03 Dec". */
export function timeAgo(timestamp) {
  const minutes = Math.max(0, Math.round((Date.now() - timestamp) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(timestamp).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

/**
 * Notifications reducer.
 * Actions: MARK_READ { id }, MARK_UNREAD { id }, DELETE { id }, RESTORE { item }, MARK_ALL_READ, CLEAR_READ.
 */
export function notificationsReducer(state, action) {
  switch (action.type) {
    case 'MARK_READ':
      return state.map((item) => (item.id === action.id ? { ...item, read: true } : item));
    case 'MARK_UNREAD':
      return state.map((item) => (item.id === action.id ? { ...item, read: false } : item));
    case 'DELETE':
      return state.filter((item) => item.id !== action.id);
    case 'RESTORE':
      return state.some((item) => item.id === action.item.id) ? state : [...state, action.item];
    case 'MARK_ALL_READ':
      return state.map((item) => ({ ...item, read: true }));
    case 'CLEAR_READ':
      return state.filter((item) => !item.read);
    case 'CLEAR_ALL':
      return [];
    default:
      return state;
  }
}