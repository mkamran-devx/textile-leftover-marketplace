import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Factory,
  Lock,
  Mail,
  MessagesSquare,
  PackageCheck,
  ShieldCheck,
  Store,
  Warehouse,
} from 'lucide-react';
import Logo from '../components/ui/Logo';
import Button from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { mockUsers } from '../data/mockData';

const DEMO_PASSWORD = 'textile123';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_ROUTES = {
  FACTORY: '/dashboard',
  WHOLESALER: '/dashboard',
  SHOP: '/dashboard',
  ADMIN: '/admin',
};

const VALUE_PROPS = [
  {
    icon: ShieldCheck,
    title: 'Verified sellers only',
    text: 'Every factory and wholesaler is checked against NTN and CNIC records before listing.',
  },
  {
    icon: MessagesSquare,
    title: 'AI-assisted negotiation',
    text: 'Agree on bulk pricing with offers and counter-offers, without the back-and-forth calls.',
  },
  {
    icon: PackageCheck,
    title: 'Stock reserved at order',
    text: 'Surplus rolls are held the moment you order, with delivery tracked to your door.',
  },
];

const PLATFORM_STATS = [
  { value: '1,200+', label: 'Verified sellers' },
  { value: '48,000', label: 'Meters traded weekly' },
  { value: '36', label: 'Cities served' },
];

const DEMO_ACCOUNTS = [
  { key: 'seller', label: 'Factory', icon: Factory },
  { key: 'wholesaler', label: 'Wholesaler', icon: Warehouse },
  { key: 'buyer', label: 'Shop', icon: Store },
  { key: 'admin', label: 'Admin', icon: ShieldCheck },
];

function validateEmail(value) {
  if (!value.trim()) return 'Enter your business email address.';
  if (!EMAIL_PATTERN.test(value.trim())) return 'Enter a valid email, like name@company.pk.';
  return '';
}

function validatePassword(value) {
  if (!value) return 'Enter your password.';
  if (value.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-indigo-600 lg:flex lg:w-1/2 xl:w-[55%]">
      <span className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-500/40" />
      <span className="pointer-events-none absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-indigo-700/40" />
      <span className="pointer-events-none absolute right-24 top-40 h-40 w-40 rounded-full border border-indigo-400/40" />

      <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
        <Logo size="lg" variant="light" />

        <div className="max-w-lg">
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-200">B2B textile marketplace</p>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
            Turn surplus fabric into working capital.
          </h1>
          <p className="mt-5 text-base text-indigo-100">
            TextileLink connects factories, wholesalers and shops across Pakistan, so leftover stock finds a buyer instead of a
            warehouse shelf.
          </p>

          <ul className="mt-10 space-y-6">
            {VALUE_PROPS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white ring-1 ring-white/20">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-1 text-sm text-indigo-100">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <dl className="grid grid-cols-3 gap-6 border-t border-white/15 pt-8">
          {PLATFORM_STATS.map((stat) => (
            <div key={stat.label}>
              <dt className="text-xs font-medium uppercase tracking-wider text-indigo-200">{stat.label}</dt>
              <dd className="mt-1 text-2xl font-bold text-white tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { login, logout } = useAuth();
  const redirectTimer = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const errors = useMemo(() => ({ email: validateEmail(email), password: validatePassword(password) }), [email, password]);
  const isValid = !errors.email && !errors.password;

  useEffect(() => {
    logout();
  }, [logout]);

  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  const fillDemo = (key) => {
    setEmail(mockUsers[key].email);
    setPassword(DEMO_PASSWORD);
    setTouched({ email: false, password: false });
    setAuthError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setTouched({ email: true, password: true });
    if (!isValid || loading) return;

    setLoading(true);
    setAuthError('');

    redirectTimer.current = setTimeout(() => {
      const user = Object.values(mockUsers).find((candidate) => candidate.email === email.trim().toLowerCase());

      if (!user || password !== DEMO_PASSWORD) {
        setLoading(false);
        setAuthError('The email or password you entered is incorrect. Please try again.');
        return;
      }

      login(user);
      showToast(`Welcome back, ${user.name}. Redirecting to your workspace.`, 'success');
      redirectTimer.current = setTimeout(() => {
        navigate(ROLE_ROUTES[user.role] || '/dashboard');
      }, 700);
    }, 900);
  };

  const emailInvalid = touched.email && errors.email;
  const passwordInvalid = touched.password && errors.password;

  return (
    <div className="flex min-h-screen bg-white">
      <BrandPanel />

      <main className="flex w-full flex-col bg-slate-50 lg:w-1/2 xl:w-[45%]">
        <div className="flex items-center justify-between px-6 py-6 lg:justify-end lg:px-12">
          <Logo size="md" className="lg:hidden" />
          <p className="text-sm text-slate-500">
            New to TextileLink?{' '}
            <button
              type="button"
              onClick={() => showToast('Registration opens after seller verification is enabled for your region.', 'info')}
              className="font-semibold text-indigo-600 transition hover:text-indigo-700 focus:outline-none focus-visible:underline"
            >
              Create account
            </button>
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900">Sign in</h2>
              <p className="mt-2 text-sm text-slate-500">Access your listings, orders and negotiations.</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              {authError && (
                <div role="alert" className="mb-6 flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3">
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />
                  <p className="text-sm text-rose-800">{authError}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Business email
                  </label>
                  <div className="relative">
                    <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setAuthError('');
                      }}
                      onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                      placeholder="name@company.pk"
                      aria-invalid={Boolean(emailInvalid)}
                      aria-describedby={emailInvalid ? 'email-error' : undefined}
                      className={`w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 ${
                        emailInvalid ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-indigo-500'
                      }`}
                    />
                  </div>
                  {emailInvalid && (
                    <p id="email-error" className="mt-1.5 text-xs text-rose-600">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => showToast('A password reset link has been sent if this email is registered.', 'info')}
                      className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700 focus:outline-none focus-visible:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setAuthError('');
                      }}
                      onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                      placeholder="Enter your password"
                      aria-invalid={Boolean(passwordInvalid)}
                      aria-describedby={passwordInvalid ? 'password-error' : undefined}
                      className={`w-full rounded-lg border py-2.5 pl-10 pr-11 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 ${
                        passwordInvalid ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-indigo-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {passwordInvalid && (
                    <p id="password-error" className="mt-1.5 text-xs text-rose-600">
                      {errors.password}
                    </p>
                  )}
                </div>

                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-slate-700">Keep me signed in on this device</span>
                </label>

                <Button type="submit" fullWidth loading={loading} disabled={!isValid} icon={ArrowRight} iconPosition="right">
                  {loading ? 'Signing in' : 'Sign in'}
                </Button>
              </form>

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Demo accounts</span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {DEMO_ACCOUNTS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => fillDemo(key)}
                    className="flex flex-col items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-3 text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <Icon size={20} />
                    <span className="text-xs font-semibold">{label}</span>
                  </button>
                ))}
              </div>
              <p className="mt-4 text-center text-xs text-slate-500">
                Select a role to autofill. Password: <span className="font-mono font-medium text-slate-700">{DEMO_PASSWORD}</span>
              </p>
            </div>

            <p className="mt-8 text-center text-xs text-slate-500">
              By signing in you agree to the{' '}
              <button
                type="button"
                onClick={() => showToast('Terms of Service will be published at launch.', 'info')}
                className="font-medium text-slate-700 underline-offset-2 hover:underline"
              >
                Terms of Service
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={() => showToast('Privacy Policy will be published at launch.', 'info')}
                className="font-medium text-slate-700 underline-offset-2 hover:underline"
              >
                Privacy Policy
              </button>
              .
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}