import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
import OfflineBanner from './OfflineBanner';
import { useAuth } from '../../context/AuthContext';
import { NotificationsProvider } from '../../context/NotificationsContext';

/**
 * Authenticated app shell. Redirects to sign-in when signed out, and away when the role is not allowed here.
 * @param {{ allow?: string[] }} props `allow` lists the roles that may use this part of the app.
 */
export default function Layout({ allow }) {
  const { currentUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (!currentUser) return <Navigate to="/" replace />;
  if (allow && !allow.includes(currentUser.role)) {
    return <Navigate to={currentUser.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }

  return (
    <NotificationsProvider key={currentUser.role} role={currentUser.role}>
      <div className="min-h-screen bg-slate-50">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} user={currentUser} />

        <div className="flex min-h-screen flex-col lg:pl-64">
          <OfflineBanner />
          <Navbar user={currentUser} onMenuClick={() => setSidebarOpen(true)} />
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
  allow: PropTypes.arrayOf(PropTypes.string),
};