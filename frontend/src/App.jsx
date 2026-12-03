import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { ArrowLeft, LayoutGrid } from 'lucide-react';
import Layout from './components/layout/Layout';
import EmptyState from './components/ui/EmptyState';
import { ToastProvider } from './components/ui/Toast';
import { mockUsers } from './data/mockData';
import Login from './pages/Login';
import SellerDashboard from './pages/SellerDashboard';
import Marketplace from './pages/Marketplace';
import ListingDetail from './pages/ListingDetail';
import CreateListing from './pages/CreateListing';
import AIChat from './pages/AIChat';
import Orders from './pages/Orders';
import OrderTracking from './pages/OrderTracking';
import Messages from './pages/Messages';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import AdminPanel from './pages/AdminPanel';
import AdminDashboard from './pages/AdminDashboard';

/**
 * Designed stand-in for screens that are built in later steps.
 * @param {{ title: string, backTo: string, backLabel: string }} props
 */
function UpcomingScreen({ title, backTo, backLabel }) {
  const navigate = useNavigate();
  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
      <div className="mt-8">
        <EmptyState
          icon={LayoutGrid}
          title={`${title} is next in the build queue`}
          description="This screen ships in an upcoming milestone. Use the button below to keep working."
          action={{ label: backLabel, icon: ArrowLeft, onClick: () => navigate(backTo) }}
        />
      </div>
    </div>
  );
}

UpcomingScreen.propTypes = {
  title: PropTypes.string.isRequired,
  backTo: PropTypes.string.isRequired,
  backLabel: PropTypes.string.isRequired,
};

const SELLER_UPCOMING = [
  { path: '/listings', title: 'My Listings' },
  { path: '/reviews', title: 'Reviews' },
];

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Navigate to="/" replace />} />

          <Route element={<Layout />}>
            <Route path="/dashboard" element={<SellerDashboard />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/listings/new" element={<CreateListing />} />
            <Route path="/listings/:id" element={<ListingDetail />} />
            <Route path="/negotiations" element={<AIChat />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderTracking />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings user={mockUsers.seller} />} />
            {SELLER_UPCOMING.map(({ path, title }) => (
              <Route
                key={path}
                path={path}
                element={<UpcomingScreen title={title} backTo="/marketplace" backLabel="Back to marketplace" />}
              />
            ))}
          </Route>

          <Route element={<Layout user={mockUsers.admin} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/verification" element={<AdminPanel />} />
            <Route path="/admin/notifications" element={<Notifications />} />
            <Route path="/admin/settings" element={<Settings user={mockUsers.admin} />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}