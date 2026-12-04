import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, LayoutDashboard, MessageSquare, Search, Settings, ShoppingCart, Star, Store } from 'lucide-react';
import Button from '../components/ui/Button';
import Field from '../components/ui/Field';
import StatusPage from '../components/ui/StatusPage';

const QUICK_LINKS = [
  { to: '/marketplace', label: 'Marketplace', text: 'Browse surplus fabric', icon: Store },
  { to: '/dashboard', label: 'Dashboard', text: 'Your sales overview', icon: LayoutDashboard },
  { to: '/orders', label: 'Orders', text: 'Track every order', icon: ShoppingCart },
  { to: '/messages', label: 'Messages', text: 'Chat with sellers', icon: MessageSquare },
  { to: '/reviews', label: 'Reviews', text: 'What buyers say', icon: Star },
  { to: '/settings', label: 'Settings', text: 'Profile and security', icon: Settings },
];

export default function NotFound() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [query, setQuery] = useState('');
  const [touched, setTouched] = useState(false);

  const error = query.trim() ? '' : 'Enter a fabric, seller or order ID to search.';

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  };

  const submit = (event) => {
    event.preventDefault();
    setTouched(true);
    if (error) return;
    navigate(`/marketplace?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <StatusPage
      code="404"
      icon={Compass}
      title="This page could not be found"
      description="The link may be broken, or the page may have moved. Search the marketplace or jump to one of the sections below."
      actions={[
        { label: 'Go back', icon: ArrowLeft, variant: 'secondary', onClick: goBack },
        { label: 'Go to dashboard', icon: LayoutDashboard, onClick: () => navigate('/dashboard') },
      ]}
    >
      <p className="mx-auto mb-8 max-w-full break-all rounded-lg bg-white px-3 py-2 text-center font-mono text-xs text-slate-500 ring-1 ring-slate-200">
        {pathname}
      </p>

      <form onSubmit={submit} noValidate className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm">
        <Field
          id="notfound-search"
          label="Search TextileLink"
          type="search"
          value={query}
          onChange={setQuery}
          onBlur={() => setTouched(true)}
          error={touched ? error : ''}
          placeholder="e.g. cotton, Karachi Silks, ORD-1042"
        />
        <Button type="submit" fullWidth icon={Search} disabled={Boolean(error)} className="mt-4">
          Search marketplace
        </Button>
      </form>

      <ul className="mt-8 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
        {QUICK_LINKS.map(({ to, label, text, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Icon size={20} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-900">{label}</span>
                <span className="block truncate text-sm text-slate-500">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </StatusPage>
  );
}