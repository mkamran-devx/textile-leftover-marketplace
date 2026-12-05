import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { ToastProvider } from './components/ui/Toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import DashboardRouter from './pages/DashboardRouter';
import Marketplace from './pages/Marketplace';
import ListingDetail from './pages/ListingDetail';
import MyListings from './pages/MyListings';
import CreateListing from './pages/CreateListing';
import AIChat from './pages/AIChat';
import Orders from './pages/Orders';
import OrderTracking from './pages/OrderTracking';
import Messages from './pages/Messages';
import Reviews from './pages/Reviews';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import AdminPanel from './pages/AdminPanel';
import AdminDashboard from './pages/AdminDashboard';
import EmptyStates from './pages/EmptyStates';
import NotFound from './pages/NotFound';
import { Forbidden, Maintenance, Offline, ServerError } from './pages/StatusPages';

const BUSINESS_ROLES = ['FACTORY', 'WHOLESALER', 'SHOP'];
const ADMIN_ROLES = ['ADMIN'];

function SettingsRoute() {
  const { currentUser } = useAuth();
  return <Settings user={currentUser} />;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Navigate to="/" replace />} />

            <Route element={<Layout allow={BUSINESS_ROLES} />}>
              <Route path="/dashboard" element={<DashboardRouter />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/listings" element={<MyListings />} />
              <Route path="/listings/new" element={<CreateListing />} />
              <Route path="/listings/:id" element={<ListingDetail />} />
              <Route path="/negotiations" element={<AIChat />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/:id" element={<OrderTracking />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/settings" element={<SettingsRoute />} />
              <Route path="/empty-states" element={<EmptyStates />} />
            </Route>

            <Route element={<Layout allow={ADMIN_ROLES} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/verification" element={<AdminPanel />} />
              <Route path="/admin/notifications" element={<Notifications />} />
              <Route path="/admin/settings" element={<SettingsRoute />} />
            </Route>

            <Route path="/403" element={<Forbidden />} />
            <Route path="/500" element={<ServerError />} />
            <Route path="/offline" element={<Offline />} />
            <Route path="/maintenance" element={<Maintenance />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}