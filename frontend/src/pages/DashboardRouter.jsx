import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BuyerDashboard from './BuyerDashboard';
import SellerDashboard from './SellerDashboard';
import WholesalerDashboard from './WholesalerDashboard';

/**
 * Picks the dashboard for the signed-in role.
 */
export default function DashboardRouter() {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/" replace />;

  switch (currentUser.role) {
    case 'FACTORY':
      return <SellerDashboard />;
    case 'WHOLESALER':
      return <WholesalerDashboard />;
    case 'SHOP':
      return <BuyerDashboard />;
    default:
      return <Navigate to="/admin" replace />;
  }
}