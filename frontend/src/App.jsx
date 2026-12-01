import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import SellerDashboard from './pages/SellerDashboard';
import Marketplace from './pages/Marketplace';
import AdminPanel from './pages/AdminPanel';
import { mockUsers } from './data/mockData';

export default function App() {
  const [currentUser, setCurrentUser] = useState(mockUsers.seller);

  const handleSwitchRole = (role) => {
    setCurrentUser(mockUsers[role]);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<SellerDashboard user={currentUser} onSwitchRole={handleSwitchRole} />} />
        <Route path="/marketplace" element={<Marketplace user={currentUser} onSwitchRole={handleSwitchRole} />} />
        <Route path="/admin" element={<AdminPanel user={currentUser} onSwitchRole={handleSwitchRole} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}