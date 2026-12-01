import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Search, LogOut, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import Logo from '../ui/logo';
import Badge from '../ui/Badge';

export default function Navbar({ user, onSwitchRole }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const isActive = (path) => location.pathname === path;

  const navLinks = {
    FACTORY: [
      { path: '/dashboard', label: 'Dashboard' },
      { path: '/marketplace', label: 'Marketplace' },
    ],
    WHOLESALER: [
      { path: '/dashboard', label: 'Dashboard' },
      { path: '/marketplace', label: 'Marketplace' },
    ],
    SHOP: [
      { path: '/marketplace', label: 'Marketplace' },
      { path: '/dashboard', label: 'My Orders' },
    ],
    ADMIN: [
      { path: '/admin', label: 'Verification' },
      { path: '/marketplace', label: 'Marketplace' },
    ],
  };

  const links = navLinks[user?.role] || [];

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo + Nav Links */}
          <div className="flex items-center gap-8">
            <Link to="/"><Logo size="md" /></Link>
            <div className="hidden md:flex items-center gap-1">
              {links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    isActive(link.path)
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right: Search + Bell + User Menu */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-2 w-64">
              <Search size={16} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search fabrics..."
                className="bg-transparent text-sm outline-none w-full text-slate-700 placeholder:text-slate-400"
              />
            </div>

            <button className="relative p-2 rounded-lg hover:bg-slate-100 transition">
              <Bell size={20} className="text-slate-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-3 pl-3 border-l border-slate-200"
              >
                <div className="text-right hidden md:block">
                  <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
                  <Badge variant="purple">{user?.role}</Badge>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                  {user?.initials}
                </div>
                <ChevronDown size={16} className="text-slate-400" />
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs text-slate-500">Signed in as</p>
                    <p className="text-sm font-medium text-slate-900 truncate">{user?.email}</p>
                  </div>
                  <div className="px-2 py-1 border-b border-slate-100">
                    <p className="text-xs text-slate-500 px-2 py-1">Switch Demo Role:</p>
                    {['seller', 'buyer', 'admin'].map((role) => (
                      <button
                        key={role}
                        onClick={() => { onSwitchRole(role); setShowMenu(false); }}
                        className="w-full text-left px-2 py-1.5 text-sm rounded hover:bg-slate-50 capitalize"
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => navigate('/')}
                    className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}