import { useCallback, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Navigate, useNavigate } from 'react-router-dom';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckCircle2, Eye, MessageSquare, PackageCheck, ShoppingCart, Store, Truck } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { mockWholesalerOrders } from '../data/mockData';
import { formatDate, formatNumber, formatPKR } from '../utils/format';

const SELLING_SERIES = [5000, 8000, 6000, 12000, 9000, 15000, 11000];
const BUYING_SERIES = [15000, 20000, 18000, 25000, 22000, 30000, 28000];
const ACTIVE_LISTINGS = 2;

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'INCOMING', label: 'Selling Orders (received from Shops)' },
  { key: 'OUTGOING', label: 'Buying Orders (placed with Factories)' },
];

const ACCENTS = {
  emerald: { border: 'border-t-emerald-600', bubble: 'bg-emerald-50 text-emerald-600', pill: 'bg-emerald-50 text-emerald-700', stroke: '#059669' },
  indigo: { border: 'border-t-indigo-600', bubble: 'bg-indigo-50 text-indigo-600', pill: 'bg-indigo-50 text-indigo-700', stroke: '#4F46E5' },
};

/**
 * Card with three headline numbers for one side of the business.
 * @param {{ title: string, subtitle: string, icon: React.ElementType, accent: 'emerald'|'indigo', rows: Array<{ label: string, value: string|number }> }} props
 */
function StatGroup({ title, subtitle, icon: Icon, accent, rows }) {
  const tone = ACCENTS[accent];
  return (
    <section aria-label={title} className={`rounded-xl border border-t-4 border-slate-200 bg-white p-6 shadow-sm ${tone.border}`}>
      <div className="flex items-center gap-3">
        <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${tone.bubble}`}>
          <Icon size={24} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
      </div>
      <dl className="mt-4 divide-y divide-slate-100">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

StatGroup.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  accent: PropTypes.oneOf(['emerald', 'indigo']).isRequired,
  rows: PropTypes.arrayOf(
    PropTypes.shape({ label: PropTypes.string.isRequired, value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired })
  ).isRequired,
};

/**
 * @param {{ active?: boolean, payload?: Array<object>, label?: string }} props
 */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold tabular-nums text-slate-900">{formatPKR(payload[0].value)}</p>
    </div>
  );
}

ChartTooltip.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.arrayOf(PropTypes.object),
  label: PropTypes.string,
};

/**
 * Line chart card with a title and a total pill.
 * @param {{ title: string, subtitle: string, data: Array<{ day: string, amount: number }>, accent: 'emerald'|'indigo' }} props
 */
function TrendCard({ title, subtitle, data, accent }) {
  const tone = ACCENTS[accent];
  const total = data.reduce((sum, point) => sum + point.amount, 0);
  return (
    <section aria-label={title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${tone.pill}`}>
          {formatPKR(total)} total
        </span>
      </div>
      <div className="mt-6 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={8} interval="preserveStartEnd" />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={40}
              tick={{ fill: '#64748B', fontSize: 12 }}
              tickFormatter={(value) => `${value / 1000}k`}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#CBD5E1', strokeDasharray: '4 4' }} />
            <Line
              type="monotone"
              dataKey="amount"
              stroke={tone.stroke}
              strokeWidth={2.5}
              dot={{ r: 3, fill: tone.stroke, stroke: '#FFFFFF', strokeWidth: 2 }}
              activeDot={{ r: 5, fill: tone.stroke, stroke: '#FFFFFF', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

TrendCard.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  data: PropTypes.arrayOf(PropTypes.shape({ day: PropTypes.string.isRequired, amount: PropTypes.number.isRequired })).isRequired,
  accent: PropTypes.oneOf(['emerald', 'indigo']).isRequired,
};

function TypeBadge({ direction }) {
  return direction === 'INCOMING' ? (
    <Badge status="COMPLETED" label="Sale" />
  ) : (
    <Badge status="PROCESSING" label="Purchase" />
  );
}

TypeBadge.propTypes = {
  direction: PropTypes.string.isRequired,
};

/**
 * @param {{ user: { name: string } }} props
 */
function WholesalerDashboardView({ user }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const tableRef = useRef(null);

  const [orders, setOrders] = useState(mockWholesalerOrders);
  const [filter, setFilter] = useState('ALL');
  const [detail, setDetail] = useState(null);

  const closeDetail = useCallback(() => setDetail(null), []);

  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - index));
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      }),
    []
  );
  const sellingData = useMemo(() => days.map((day, i) => ({ day, amount: SELLING_SERIES[i] })), [days]);
  const buyingData = useMemo(() => days.map((day, i) => ({ day, amount: BUYING_SERIES[i] })), [days]);

  const incoming = orders.filter((o) => o.direction === 'INCOMING');
  const outgoing = orders.filter((o) => o.direction === 'OUTGOING');
  const sum = (list) => list.reduce((total, o) => total + o.total, 0);
  const count = (list, status) => list.filter((o) => o.status === status).length;

  const sellingRows = [
    { label: 'Total Revenue', value: formatPKR(sum(incoming)) },
    { label: 'Active Listings', value: ACTIVE_LISTINGS },
    { label: 'Pending Orders', value: count(incoming, 'PENDING') },
  ];
  const buyingRows = [
    { label: 'Total Spent', value: formatPKR(sum(outgoing)) },
    { label: 'Pending Purchases', value: count(outgoing, 'PENDING') },
    { label: 'Active Deliveries', value: count(outgoing, 'DISPATCHED') },
  ];

  const tableRows = useMemo(
    () =>
      [...orders]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 6)
        .filter((o) => filter === 'ALL' || o.direction === filter)
        .map((o) => ({ ...o, type: o.direction === 'INCOMING' ? 'Sale' : 'Purchase' })),
    [orders, filter]
  );

  const showFilter = (key) => {
    setFilter(key);
    if (tableRef.current) tableRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const setStatus = (order, status, message) => {
    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status } : o)));
    showToast(message, 'success');
  };

  const columns = [
    { key: 'id', header: 'Order ID', sortable: true, render: (o) => <span className="font-semibold text-slate-900">{o.id}</span> },
    { key: 'type', header: 'Type', sortable: true, render: (o) => <TypeBadge direction={o.direction} /> },
    { key: 'counterparty', header: 'Counterparty', sortable: true, render: (o) => <span className="font-medium text-slate-900">{o.counterparty}</span> },
    { key: 'listing', header: 'Listing', sortable: true },
    {
      key: 'qty',
      header: 'Quantity',
      sortable: true,
      align: 'right',
      render: (o) => (
        <span className="tabular-nums">
          {formatNumber(o.qty)} {o.unit}
        </span>
      ),
    },
    { key: 'total', header: 'Total', sortable: true, align: 'right', render: (o) => <span className="font-semibold tabular-nums text-slate-900">{formatPKR(o.total)}</span> },
    { key: 'status', header: 'Status', sortable: true, render: (o) => <Badge status={o.status} /> },
    { key: 'date', header: 'Date', sortable: true, render: (o) => formatDate(o.date) },
  ];

  const getActions = (order) => [
    { label: 'View details', icon: Eye, onClick: () => setDetail(order) },
    {
      label: 'Confirm order',
      icon: CheckCircle2,
      hidden: !(order.direction === 'INCOMING' && order.status === 'PENDING'),
      onClick: () => setStatus(order, 'CONFIRMED', `${order.id} confirmed. Stock reserved for ${order.counterparty}.`),
    },
    {
      label: 'Mark as dispatched',
      icon: Truck,
      hidden: !(order.direction === 'INCOMING' && order.status === 'CONFIRMED'),
      onClick: () => setStatus(order, 'DISPATCHED', `${order.id} dispatched to ${order.counterparty}.`),
    },
    {
      label: 'Mark as received',
      icon: PackageCheck,
      hidden: !(order.direction === 'OUTGOING' && order.status === 'DISPATCHED'),
      onClick: () => setStatus(order, 'DELIVERED', `${order.id} marked as received from ${order.counterparty}.`),
    },
    { label: 'Message counterparty', icon: MessageSquare, onClick: () => navigate('/messages') },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Wholesaler Dashboard — {user.name}</h1>
        <p className="mt-1 text-sm text-slate-500">Your buying and selling at a glance</p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <StatGroup title="Selling to Shops" subtitle="Stock you resell in smaller quantities" icon={Store} accent="emerald" rows={sellingRows} />
        <StatGroup title="Buying from Factories" subtitle="Bulk surplus you purchase" icon={ShoppingCart} accent="indigo" rows={buyingRows} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TrendCard title="Selling to Shops" subtitle="Revenue, last 7 days" data={sellingData} accent="emerald" />
        <TrendCard title="Buying from Factories" subtitle="Spend, last 7 days" data={buyingData} accent="indigo" />
      </div>

      <div className="mb-8 mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button variant="secondary" icon={Store} onClick={() => showFilter('INCOMING')}>
          View Selling Orders
        </Button>
        <Button variant="secondary" icon={ShoppingCart} onClick={() => showFilter('OUTGOING')}>
          View Purchase Orders
        </Button>
      </div>

      <section ref={tableRef} aria-label="Recent activity" className="scroll-mt-24 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="p-6 pb-4">
          <h2 className="text-xl font-semibold text-slate-900">Recent Activity</h2>
          <p className="mt-1 text-sm text-slate-500">The last 6 orders across both directions.</p>
          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter orders by direction">
            {FILTERS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                onClick={() => setFilter(key)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  filter === key ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {tableRows.length > 0 ? (
          <DataTable columns={columns} rows={tableRows} rowKey="id" getActions={getActions} initialSort={{ key: 'date', direction: 'desc' }} />
        ) : (
          <div className="border-t border-slate-200">
            <EmptyState
              bordered={false}
              icon={ShoppingCart}
              title="No orders in this view"
              description="Switch back to all orders to see everything."
              action={{ label: 'Show all orders', onClick: () => setFilter('ALL') }}
            />
          </div>
        )}
      </section>

      {detail && (
        <Modal
          title={`Order ${detail.id}`}
          description={detail.direction === 'INCOMING' ? 'Sold to a shop' : 'Bought from a factory'}
          onClose={closeDetail}
          size="sm"
          footer={
            <Button variant="secondary" onClick={closeDetail}>
              Close
            </Button>
          }
        >
          <dl className="space-y-3">
            {[
              ['Counterparty', detail.counterparty],
              ['Listing', detail.listing],
              ['Quantity', `${formatNumber(detail.qty)} ${detail.unit}`],
              ['Price per meter', formatPKR(Math.round(detail.total / detail.qty))],
              ['Order total', formatPKR(detail.total)],
              ['Date', formatDate(detail.date)],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 text-sm">
                <dt className="text-slate-500">{label}</dt>
                <dd className="text-right font-semibold text-slate-900">{value}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 text-sm">
              <dt className="text-slate-500">Status</dt>
              <dd>
                <Badge status={detail.status} />
              </dd>
            </div>
          </dl>
        </Modal>
      )}
    </div>
  );
}

WholesalerDashboardView.propTypes = {
  user: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
};

/**
 * Route guard: only WHOLESALER users see this dashboard.
 */
export default function WholesalerDashboard() {
  const { currentUser } = useAuth();
  if (!currentUser || currentUser.role !== 'WHOLESALER') return <Navigate to="/dashboard" replace />;
  return <WholesalerDashboardView user={currentUser} />;
}