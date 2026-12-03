import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Eye,
  MessageSquare,
  Package,
  PackageCheck,
  Plus,
  Scale,
  ShoppingCart,
  Star,
  Truck,
  Wallet,
  XCircle,
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import EmptyState from '../components/ui/EmptyState';
import StatCard from '../components/ui/StatCard';
import { useToast } from '../components/ui/Toast';
import { mockOrders, mockUsers } from '../data/mockData';

const REVENUE_DATA = [
  { month: 'Jun', revenue: 82000 },
  { month: 'Jul', revenue: 96000 },
  { month: 'Aug', revenue: 74000 },
  { month: 'Sep', revenue: 118000 },
  { month: 'Oct', revenue: 134000 },
  { month: 'Nov', revenue: 166500 },
];

const RANGES = [
  { key: 3, label: '3M' },
  { key: 6, label: '6M' },
];

const SELLER_SUMMARY = { activeListings: 12, rating: 4.8, openOffers: 2 };

const ORDER_TABS = [
  { key: 'ALL', label: 'All', statuses: null },
  { key: 'PENDING', label: 'Pending', statuses: ['PENDING'] },
  { key: 'CONFIRMED', label: 'Confirmed', statuses: ['CONFIRMED'] },
  { key: 'DISPATCHED', label: 'Dispatched', statuses: ['DISPATCHED'] },
  { key: 'COMPLETED', label: 'Completed', statuses: ['DELIVERED', 'COMPLETED'] },
  { key: 'CANCELLED', label: 'Cancelled', statuses: ['CANCELLED'] },
];

const ATTENTION_TONES = {
  amber: 'bg-amber-50 text-amber-600',
  indigo: 'bg-indigo-50 text-indigo-600',
  rose: 'bg-rose-50 text-rose-600',
};

function formatPKR(value) {
  return `PKR ${Number(value).toLocaleString('en-US')}`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function percentChange(current, previous) {
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function RevenueTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold tabular-nums text-slate-900">{formatPKR(payload[0].value)}</p>
    </div>
  );
}

RevenueTooltip.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.arrayOf(PropTypes.object),
  label: PropTypes.string,
};

export default function SellerDashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const seller = mockUsers.seller;

  const [orders, setOrders] = useState(mockOrders);
  const [tab, setTab] = useState('ALL');
  const [range, setRange] = useState(6);

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const chartData = useMemo(() => REVENUE_DATA.slice(-range), [range]);
  const rangeTotal = useMemo(() => chartData.reduce((sum, point) => sum + point.revenue, 0), [chartData]);

  const latest = REVENUE_DATA[REVENUE_DATA.length - 1];
  const previous = REVENUE_DATA[REVENUE_DATA.length - 2];
  const revenueTrend = percentChange(latest.revenue, previous.revenue);

  const activeOrders = orders.filter((o) => ['PENDING', 'CONFIRMED', 'DISPATCHED'].includes(o.status)).length;
  const pendingOrders = orders.filter((o) => o.status === 'PENDING').length;

  const tabCounts = useMemo(() => {
    const counts = {};
    ORDER_TABS.forEach(({ key, statuses }) => {
      counts[key] = statuses ? orders.filter((o) => statuses.includes(o.status)).length : orders.length;
    });
    return counts;
  }, [orders]);

  const visibleOrders = useMemo(() => {
    const active = ORDER_TABS.find((t) => t.key === tab);
    return active && active.statuses ? orders.filter((o) => active.statuses.includes(o.status)) : orders;
  }, [orders, tab]);

  const updateStatus = (id, status, message, tone = 'success') => {
    setOrders((list) => list.map((order) => (order.id === id ? { ...order, status } : order)));
    showToast(message, tone);
  };

  const getActions = (order) => [
    { label: 'View order', icon: Eye, onClick: () => navigate(`/orders/${order.id}`) },
    {
      label: 'Confirm order',
      icon: CheckCircle2,
      hidden: order.status !== 'PENDING',
      onClick: () => updateStatus(order.id, 'CONFIRMED', `${order.id} confirmed. Stock has been reserved for ${order.buyer}.`),
    },
    {
      label: 'Mark as dispatched',
      icon: Truck,
      hidden: order.status !== 'CONFIRMED',
      onClick: () => updateStatus(order.id, 'DISPATCHED', `${order.id} marked as dispatched. ${order.buyer} has been notified.`),
    },
    {
      label: 'Mark as delivered',
      icon: PackageCheck,
      hidden: order.status !== 'DISPATCHED',
      onClick: () => updateStatus(order.id, 'DELIVERED', `${order.id} marked as delivered. ${order.buyer} can now leave a review.`),
    },
    { label: 'Message buyer', icon: MessageSquare, onClick: () => navigate('/messages') },
    {
      label: 'Cancel order',
      icon: XCircle,
      danger: true,
      hidden: !['PENDING', 'CONFIRMED'].includes(order.status),
      onClick: () => updateStatus(order.id, 'CANCELLED', `${order.id} was cancelled and stock released.`, 'error'),
    },
  ];

  const columns = [
    {
      key: 'id',
      header: 'Order',
      sortable: true,
      render: (order) => <span className="font-semibold text-slate-900">{order.id}</span>,
    },
    {
      key: 'buyer',
      header: 'Buyer',
      sortable: true,
      render: (order) => (
        <span className="flex items-center gap-3">
          <Avatar name={order.buyer} size="sm" />
          <span className="font-medium text-slate-900">{order.buyer}</span>
        </span>
      ),
    },
    { key: 'listing', header: 'Listing', sortable: true },
    {
      key: 'qty',
      header: 'Quantity',
      sortable: true,
      align: 'right',
      render: (order) => (
        <span className="tabular-nums">
          {order.qty.toLocaleString('en-US')} {order.unit}
        </span>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      sortable: true,
      align: 'right',
      render: (order) => <span className="font-semibold tabular-nums text-slate-900">{formatPKR(order.total)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (order) => <Badge status={order.status} />,
    },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (order) => formatDate(order.date),
    },
  ];

  const attention = [
    pendingOrders > 0 && {
      id: 'pending',
      icon: Clock,
      tone: 'amber',
      title: `${pendingOrders} ${pendingOrders === 1 ? 'order awaits' : 'orders await'} confirmation`,
      text: 'Confirm to reserve stock and notify the buyer.',
      cta: 'Review',
      onClick: () => setTab('PENDING'),
    },
    {
      id: 'offers',
      icon: Scale,
      tone: 'indigo',
      title: `${SELLER_SUMMARY.openOffers} price offers waiting`,
      text: 'Buyers are negotiating on Linen Blend and Silk Scraps.',
      cta: 'Respond',
      onClick: () => navigate('/negotiations'),
    },
    {
      id: 'stock',
      icon: AlertTriangle,
      tone: 'rose',
      title: 'Denim Off-Cuts running low',
      text: 'Only 80 meters remain. Restock or pause the listing.',
      cta: 'Manage',
      onClick: () => navigate('/listings'),
    },
  ].filter(Boolean);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{today}</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Welcome back, {seller.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Here is how your surplus stock is performing this month.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            icon={Download}
            onClick={() => showToast('Your November 2026 sales report is being prepared.', 'info')}
          >
            Export report
          </Button>
          <Button icon={Plus} onClick={() => navigate('/listings/new')}>
            New listing
          </Button>
        </div>
      </div>

      <section aria-label="Key metrics" className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue (Nov)" value={formatPKR(latest.revenue)} icon={Wallet} trend={revenueTrend} />
        <StatCard label="Active orders" value={activeOrders} icon={ShoppingCart} trend={12.5} />
        <StatCard label="Active listings" value={SELLER_SUMMARY.activeListings} icon={Package} trend={8.3} />
        <StatCard label="Seller rating" value={`${SELLER_SUMMARY.rating} / 5`} icon={Star} trend={2.1} />
      </section>

      <section className="mb-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Revenue</h2>
              <p className="mt-1 text-sm text-slate-500">
                {chartData[0].month} to {chartData[chartData.length - 1].month} 2026
              </p>
              <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">{formatPKR(rangeTotal)}</p>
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
                    range === option.key
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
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
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  dy={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  tickFormatter={(value) => `${value / 1000}k`}
                />
                <Tooltip content={<RevenueTooltip />} cursor={{ stroke: '#CBD5E1', strokeDasharray: '4 4' }} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  fill="url(#revenueFill)"
                  activeDot={{ r: 5, fill: '#4F46E5', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Needs your attention</h2>
          <p className="mt-1 text-sm text-slate-500">Actions that keep buyers moving.</p>
          <ul className="mt-5 space-y-4">
            {attention.map(({ id, icon: Icon, tone, title, text, cta, onClick }) => (
              <li key={id} className="flex items-start gap-3 rounded-lg border border-slate-200 p-4 transition hover:shadow-md">
                <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${ATTENTION_TONES[tone]}`}>
                  <Icon size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{title}</p>
                  <p className="mt-0.5 text-sm text-slate-500">{text}</p>
                  <Button variant="secondary" size="sm" className="mt-3" onClick={onClick}>
                    {cta}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-6 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Recent orders</h2>
            <p className="mt-1 text-sm text-slate-500">Track and fulfil orders placed on your listings.</p>
          </div>
          <Button variant="ghost" onClick={() => navigate('/orders')}>
            View all orders
          </Button>
        </div>

        <div className="flex gap-2 overflow-x-auto px-6 pb-4" role="tablist" aria-label="Filter orders by status">
          {ORDER_TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                tab === key ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                  tab === key ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tabCounts[key]}
              </span>
            </button>
          ))}
        </div>

        {visibleOrders.length > 0 ? (
          <DataTable
            columns={columns}
            rows={visibleOrders}
            rowKey="id"
            getActions={getActions}
            initialSort={{ key: 'date', direction: 'desc' }}
          />
        ) : (
          <div className="border-t border-slate-200">
            <EmptyState
              bordered={false}
              icon={ClipboardList}
              title="No orders in this view"
              description="Nothing matches this status right now. Orders will appear here as buyers check out your listings."
              action={{ label: 'Show all orders', onClick: () => setTab('ALL') }}
            />
          </div>
        )}
      </section>
    </div>
  );
}