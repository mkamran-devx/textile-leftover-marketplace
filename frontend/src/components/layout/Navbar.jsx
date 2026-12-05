import { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Search, UserCog } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { useToast } from '../ui/Toast';
import NotificationDropdown from './NotificationDropdown';

/**
 * Top bar with search, notifications and account menu. Search scope and links depend on the user's role.
 * @param {{ user: { name: string, initials: string, role: string }, onMenuClick: Function }} props
 */
export default function Navbar({ user, onMenuClick }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [userOpen, setUserOpen] = useState(false);
  const userRef = useRef(null);

  const isAdmin = user.role === 'ADMIN';
  const base = isAdmin ? '/admin' : '';
  const searchPath = isAdmin ? '/admin/verification' : '/marketplace';

  const closeUser = useCallback(() => setUserOpen(false), []);

  useEffect(() => {
    if (!userOpen) return undefined;
    const onDown = (event) => {
      if (userRef.current && !userRef.current.contains(event.target)) closeUser();
    };
    const onKey = (event) => {
      if (event.key === 'Escape') closeUser();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [userOpen, closeUser]);

  const handleSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    if (!term) {
      showToast(
        isAdmin ? 'Type an applicant name, NTN or application ID to search.' : 'Type a fabric, seller or order ID to search.',
        'info'
      );
      return;
    }
    navigate(`${searchPath}?q=${encodeURIComponent(term)}`);
  };

  const signOut = () => {
    setUserOpen(false);
    showToast('You have been signed out.', 'info');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
      >
        <Menu size={20} />
      </button>

      <form onSubmit={handleSearch} className="relative hidden max-w-md flex-1 sm:block" role="search">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isAdmin ? 'Search applicants, NTN, application ID' : 'Search fabrics, sellers, orders'}
          aria-label="Search"
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
        />
      </form>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(searchPath)}
          aria-label={isAdmin ? 'Search applications' : 'Search marketplace'}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:hidden"
        >
          <Search size={20} />
        </button>

        <NotificationDropdown basePath={base} />

        <div ref={userRef} className="relative">
          <button
            type="button"
            onClick={() => setUserOpen((open) => !open)}
            aria-expanded={userOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Avatar initials={user.initials} name={user.name} size="sm" tone="solid" />
            <span className="hidden text-left md:block">
              <span className="block text-sm font-semibold leading-tight text-slate-900">{user.name}</span>
              <span className="block text-xs capitalize text-slate-500">{user.role.toLowerCase()}</span>
            </span>
            <ChevronDown size={16} className="hidden text-slate-400 md:block" />
          </button>

          {userOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setUserOpen(false);
                  navigate(`${base}/settings`);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <UserCog size={16} />
                Profile and settings
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={signOut}
                className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

Navbar.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string.isRequired,
    initials: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
  }).isRequired,
  onMenuClick: PropTypes.func.isRequired,
};