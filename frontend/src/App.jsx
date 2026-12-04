import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { ToastProvider } from './components/ui/Toast';
import { mockUsers } from './data/mockData';
import Login from './pages/Login';
import SellerDashboard from './pages/SellerDashboard';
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
            <Route path="/listings" element={<MyListings />} />
            <Route path="/listings/new" element={<CreateListing />} />
            <Route path="/listings/:id" element={<ListingDetail />} />
            <Route path="/negotiations" element={<AIChat />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderTracking />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings user={mockUsers.seller} />} />
            <Route path="/empty-states" element={<EmptyStates />} />
          </Route>

          <Route element={<Layout user={mockUsers.admin} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/verification" element={<AdminPanel />} />
            <Route path="/admin/notifications" element={<Notifications />} />
            <Route path="/admin/settings" element={<Settings user={mockUsers.admin} />} />
          </Route>

          <Route path="/403" element={<Forbidden />} />
          <Route path="/500" element={<ServerError />} />
          <Route path="/offline" element={<Offline />} />
          <Route path="/maintenance" element={<Maintenance />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}