import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import PropTypes from 'prop-types';
import { adminNotifications, sellerNotifications } from '../data/notificationData';
import { notificationsReducer } from '../utils/notifications';
import { clearOutbox, readOutbox } from '../utils/outbox';

const NotificationsContext = createContext(null);
const SELLER_ROLES = ['FACTORY', 'WHOLESALER'];

function initialItems(role) {
  if (role === 'ADMIN') return adminNotifications;
  if (SELLER_ROLES.includes(role)) return [...readOutbox(), ...sellerNotifications];
  return sellerNotifications;
}

/**
 * Holds notification state for the signed-in role so the navbar dropdown and the full page stay in sync.
 * Give it a `key` of the role so state resets when the role changes.
 * @param {{ role: string, children: React.ReactNode }} props
 */
export function NotificationsProvider({ role, children }) {
  const [items, dispatch] = useReducer(notificationsReducer, role, initialItems);

  // Deals accepted by the AI agent are queued for sellers; once merged they live in state only.
  useEffect(() => {
    if (SELLER_ROLES.includes(role)) clearOutbox();
  }, [role]);

  const value = useMemo(
    () => ({
      role,
      items,
      unreadCount: items.filter((item) => !item.read).length,
      dispatch,
    }),
    [role, items]
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

NotificationsProvider.propTypes = {
  role: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

/**
 * Returns { role, items, unreadCount, dispatch }.
 */
export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used inside <NotificationsProvider>');
  }
  return context;
}