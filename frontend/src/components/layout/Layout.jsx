import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
import OfflineBanner from './OfflineBanner';
import { NotificationsProvider } from '../../context/NotificationsContext';
import { mockUsers } from '../../data/mockData';

/**
 * Authenticated app shell: sidebar, top bar, routed content and footer.
 * @param {{ user?: { name: string, initials: string, role: string, status: string } }} props
 */
export default function Layout({ user = mockUsers.seller }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  return (
    <NotificationsProvider key={user.role} role={user.role}>
      <div className="min-h-screen bg-slate-50">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} user={user} />

        <div className="flex min-h-screen flex-col lg:pl-64">
          <OfflineBanner />
          <Navbar user={user} onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1">
            <div className="mx-auto w-full max-w-7xl px-6 py-8">
              <Outlet />
            </div>
          </main>
          <Footer />
        </div>
      </div>
    </NotificationsProvider>
  );
}

Layout.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string.isRequired,
    initials: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
  }),
};