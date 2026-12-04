import { useEffect, useRef } from 'react';
import { WifiOff } from 'lucide-react';
import Button from '../ui/Button';
import { useToast } from '../ui/Toast';
import useOnlineStatus from '../../hooks/useOnlineStatus';

/**
 * Banner shown at the top of the app shell while the browser has no connection.
 * Shows a confirmation toast when the connection returns.
 */
export default function OfflineBanner() {
  const online = useOnlineStatus();
  const { showToast } = useToast();
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
    } else if (wasOffline.current) {
      wasOffline.current = false;
      showToast('Connection restored. Everything is up to date again.', 'success');
    }
  }, [online, showToast]);

  if (online) return null;

  return (
    <div role="alert" className="flex flex-col gap-3 border-b border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p className="flex items-start gap-2.5 text-sm font-medium text-amber-900">
        <WifiOff size={20} className="mt-0.5 shrink-0 text-amber-600" />
        You are offline. Messages and orders will not update until your connection returns.
      </p>
      <Button
        variant="secondary"
        size="sm"
        className="shrink-0"
        onClick={() =>
          showToast(navigator.onLine ? 'Your connection is back.' : 'Still offline. Check your Wi-Fi or mobile data.', navigator.onLine ? 'success' : 'error')
        }
      >
        Check connection
      </Button>
    </div>
  );
}