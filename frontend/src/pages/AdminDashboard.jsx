import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Ban,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Factory,
  MessageSquare,
  Package,
  ShoppingCart,
  UserCheck,
  Wallet,
  Warehouse,
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import EmptyState from '../components/ui/EmptyState';
import StatCard from '../components/ui/StatCard';
import { useToast } from '../components/ui/Toast';
import ActivityFeed from '../components/admin/ActivityFeed';
import {
  CATEGORY_SHARE,
  MARKET_HEALTH,
  PLATFORM_MONTHLY,
  PLATFORM_TOTALS,
  RECENT_ACTIVITY,
  TOP_SELLERS,
} from '../data/adminData';
import { initialApplications } from '../data/verificationData';
import { businessTypeLabel } from '../utils/verification';
import { formatDate, formatNumber, formatPKR } from '../utils/format';

const RANGES = [
  { key: 3, label: '3M' },
  { key: 6, label: '6M' },
];

function percentChange(current, previous) {
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function formatMillions(value) {
  return `${(value / 1000000).toFixed(1)}M`;
}

/**
 * Tooltip for the GMV chart.
 * @param {{ active?: boolean, payload?: Array<object>, label?: string }} props
 */
function GmvTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold tabular-nums text-slate-900">{formatPKR(payload[0].value)}</p>
    </div>
  );
}

GmvTooltip.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.arrayOf(PropTypes.object),
  label: PropTypes.string,
};

/**
 * Tooltip for the new business sign-ups chart.
 * @param {{ active?: boolean, payload?: Array<object>, label?: string }} props
 */
function SignupTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const total = payload.reduce((sum, row) => sum + row.value, 0);
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      {payload.map((row) => (
        <p key={row.dataKey} className="mt-1 flex items-center justify-between gap-6 text-sm">
          <span className="text-slate-500">{row.name}</span>
          <span className="font-semibold tabular-nums text-slate-900">{row.value}</span>
        </p>
      ))}
      <p className="mt-1.5 flex items-center justify-between gap-6 border-t border-slate-100 pt-1.5 text-sm">
        <span className="text-slate-500">Total</span>
        <span className="font-semibold tabular-nums text-slate-900">{total}</span>
      </p>
    </div>
  );
}

SignupTooltip.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.arrayOf(PropTypes.object),
  label: PropTypes.string,
};

/**
 * Small pill showing a seller's business type.
 * @param {{ type: string }} props
 */
function TypePill({ type }) {
  const Icon = type === 'FACTORY' ? Factory : Warehouse;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
      <Icon size={16} />
      {businessTypeLabel(type)}
    </span>
  );
}

TypePill.propTypes = {
  type: PropTypes.string.isRequired,
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [range, setRange] = useState(6);
  const [sellers, setSellers] = useState(TOP_SELLERS);

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const chartData = useMemo(() => PLATFORM_MONTHLY.slice(-range), [range]);
  const rangeGmv = useMemo(() => chartData.reduce((sum, point) => sum + point.gmv, 0), [chartData]);
  const rangeSignups = useMemo(
    () => chartData.reduce((sum, point) => sum + point.factories + point.wholesalers + point.shops, 0),
    [chartData]
  );

  const latest = PLATFORM_MONTHLY[PLATFORM_MONTHLY.length - 1];
  const previous = PLATFORM_MONTHLY[PLATFORM_MONTHLY.length - 2];

  const pending = useMemo(
    () =>
      initialApplications
        .filter((app) => app.status === 'PENDING')
        .sort((a, b) => a.appliedOn.localeCompare(b.appliedOn)),
    []
  );

  const toggleSuspend = (seller) => {
    const suspending = seller.status === 'APPROVED';
    setSellers((list) =>
      list.map((item) => (item.id === seller.id ? { ...item, status: suspending ? 'SUSPENDED' : 'APPROVED' } : item))
    );
    showToast(
      suspending
        ? `${seller.name} suspended. Their listings are hidden from the marketplace.`
        : `${seller.name} reinstated. Their listings are visible again.`,
      suspending ? 'error' : 'success'
    );
  };

  const columns = [
    {
      key: 'name',
      header: 'Seller',
      sortable: true,
      render: (seller) => (
        <span className="flex items-center gap-3">
          <Avatar name={seller.name} size="sm" />
          <span>
            <span className="block font-semibold text-slate-900">{seller.name}</span>
            <span className="block text-xs text-slate-500">{seller.city}</span>
          </span>
        </span>
      ),
    },
    { key: 'businessType', header: 'Type', sortable: true, render: (seller) => <TypePill type={seller.businessType} /> },
    {
      key: 'listings',
      header: 'Listings',
      sortable: true,
      align: 'right',
      render: (seller) => <span className="tabular-nums">{seller.listings}</span>,
    },
    {
      key: 'orders',
      header: 'Orders',
      sortable: true,
      align: 'right',
      render: (seller) => <span className="tabular-nums">{formatNumber(seller.orders)}</span>,
    },
    {
      key: 'gmv',
      header: 'GMV',
      sortable: true,
      align: 'right',
      render: (seller) => <span className="font-semibold tabular-nums text-slate-900">{formatPKR(seller.gmv)}</span>,
    },
    {
      key: 'rating',
      header: 'Rating',
      sortable: true,
      align: 'right',
      render: (seller) => <span className="tabular-nums">{seller.rating.toFixed(1)}</span>,
    },
    { key: 'status', header: 'Status', sortable: true, render: (seller) => <Badge status={seller.status} /> },
  ];

  const getActions = (seller) => [
    {
      label: 'View seller profile',
      icon: Eye,
      onClick: () => showToast(`Opening the profile for ${seller.name}.`, 'info'),
    },
    {
      label: 'Message seller',
      icon: MessageSquare,
      onClick: () => showToast(`Draft message to ${seller.name} opened.`, 'info'),
    },
    {
      label: 'Suspend seller',
      icon: Ban,
      danger: true,
      hidden: seller.status !== 'APPROVED',
      onClick: () => toggleSuspend(seller),
    },
    {
      label: 'Reinstate seller',
      icon: CheckCircle2,
      hidden: seller.status !== 'SUSPENDED',
      onClick: () => toggleSuspend(seller),
    },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{today}</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Platform overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Trade volume, sign-ups and seller health across TextileLink.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            icon={Download}
            onClick={() => showToast('Your November 2026 platform report is being prepared.', 'info')}
          >
            Export report
          </Button>
          <Button icon={UserCheck} onClick={() => navigate('/admin/verification')}>
            Review sellers
          </Button>
        </div>
      </div>

      <section aria-label="Key metrics" className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Registered businesses"
          value={formatNumber(PLATFORM_TOTALS.businesses)}
          icon={Building2}
          trend={PLATFORM_TOTALS.businessesTrend}
        />
        <StatCard
          label="Active listings"
          value={formatNumber(PLATFORM_TOTALS.activeListings)}
          icon={Package}
          trend={PLATFORM_TOTALS.activeListingsTrend}
        />
        <StatCard label="Trade volume (Nov)" value={formatPKR(latest.gmv)} icon={Wallet} trend={percentChange(latest.gmv, previous.gmv)} />
        <StatCard
          label="Orders (Nov)"
          value={formatNumber(latest.orders)}
          icon={ShoppingCart}
          trend={percentChange(latest.orders, previous.orders)}
        />
      </section>

      {pending.length > 0 && (
        <section
          aria-label="Verification queue"
          className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-amber-600">
                <Clock size={24} />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-amber-900">
                  {pending.length} {pending.length === 1 ? 'seller is' : 'sellers are'} waiting for verification
                </h2>
                <p className="mt-1 text-sm text-amber-800">
                  Sellers cannot publish listings until their NTN and CNIC documents are approved.
                </p>
              </div>
            </div>
            <Button className="shrink-0" onClick={() => navigate('/admin/verification')}>
              Open verification queue
            </Button>
          </div>
          <ul className="mt-5 grid gap-3 md:grid-cols-3">
            {pending.map((app) => (
              <li key={app.id} className="flex items-center gap-3 rounded-lg border border-amber-200 bg-white p-3">
                <Avatar name={app.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{app.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {businessTypeLabel(app.businessType)}, applied {formatDate(app.appliedOn)}
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => navigate('/admin/verification')}>
                  Review
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Trade volume</h2>
              <p className="mt-1 text-sm text-slate-500">
                {chartData[0].month} to {chartData[chartData.length - 1].month} 2026
              </p>
              <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">{formatPKR(rangeGmv)}</p>
            </div>
            <div
              role="group"
              aria-label="Chart range"
              className="inline-flex self-start rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            >
              {RANGES.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={range === option.key}
                  onClick={() => setRange(option.key)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    range === option.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gmvFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={8} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  tickFormatter={formatMillions}
                />
                <Tooltip content={<GmvTooltip />} cursor={{ stroke: '#CBD5E1', strokeDasharray: '4 4' }} />
                <Area
                  type="monotone"
                  dataKey="gmv"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  fill="url(#gmvFill)"
                  activeDot={{ r: 5, fill: '#4F46E5', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">New businesses</h2>
          <p className="mt-1 text-sm text-slate-500">Sign-ups by account type.</p>
          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">{formatNumber(rangeSignups)}</p>

          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={6} />
                <YAxis tickLine={false} axisLine={false} width={30} tick={{ fill: '#64748B', fontSize: 12 }} />
                <Tooltip content={<SignupTooltip />} cursor={{ fill: '#F1F5F9' }} />
                <Bar dataKey="shops" name="Shops" stackId="signups" fill="#4F46E5" />
                <Bar dataKey="wholesalers" name="Wholesalers" stackId="signups" fill="#A5B4FC" />
                <Bar dataKey="factories" name="Factories" stackId="signups" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
              Shops
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-300" />
              Wholesalers
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              Factories
            </span>
          </div>
        </div>
      </section>

      <section className="mb-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActivityFeed items={RECENT_ACTIVITY} />
        </div>

        <div className="space-y-6">
          <section aria-label="Marketplace health" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Marketplace health</h2>
            <p className="mt-1 text-sm text-slate-500">Quality signals from the last 30 days.</p>
            <ul className="mt-5 space-y-5">
              {MARKET_HEALTH.map((metric) => (
                <li key={metric.label}>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="text-sm font-medium text-slate-700">{metric.label}</p>
                    <p className="text-sm font-bold tabular-nums text-slate-900">{metric.value}%</p>
                  </div>
                  <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-valuenow={metric.value}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={metric.label}
                  >
                    <div className="h-full rounded-full bg-indigo-600" style={{ width: `${metric.value}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">{metric.hint}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Stock by fabric" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Listed stock by fabric</h2>
            <p className="mt-1 text-sm text-slate-500">Share of meters currently on the marketplace.</p>
            <ul className="mt-5 space-y-4">
              {CATEGORY_SHARE.map((item) => (
                <li key={item.name}>
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="font-medium text-slate-700">{item.name}</span>
                    <span className="tabular-nums text-slate-500">
                      {formatNumber(item.meters)} m
                      <span className="ml-2 font-semibold text-slate-900">{item.share}%</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-500" style={{ width: `${item.share * 2.5}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-6 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Top sellers</h2>
            <p className="mt-1 text-sm text-slate-500">Ranked by trade volume. Suspend a seller to hide their listings.</p>
          </div>
          <Button variant="ghost" onClick={() => navigate('/admin/verification')}>
            Manage verification
          </Button>
        </div>

        {sellers.length > 0 ? (
          <DataTable
            columns={columns}
            rows={sellers}
            rowKey="id"
            getActions={getActions}
            initialSort={{ key: 'gmv', direction: 'desc' }}
          />
        ) : (
          <div className="border-t border-slate-200">
            <EmptyState
              bordered={false}
              icon={UserCheck}
              title="No sellers to show yet"
              description="Approved sellers with completed orders will be ranked here."
              action={{ label: 'Open verification queue', onClick: () => navigate('/admin/verification') }}
            />
          </div>
        )}
      </section>
    </div>
  );
}