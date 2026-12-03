import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Download, Eye, FileText, MessageSquare, Search, SearchX, ShoppingCart, Wallet } from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import EmptyState from '../components/ui/EmptyState';
import StatCard from '../components/ui/StatCard';
import { useToast } from '../components/ui/Toast';
import { mockOrders } from '../data/mockData';
import { formatDate, formatNumber, formatPKR } from '../utils/format';

const STATUS_OPTIONS = ['ALL', 'PENDING', 'CONFIRMED', 'DISPATCHED', 'DELIVERED', 'COMPLETED', 'CANCELLED'];

function statusLabel(value) {
  if (value === 'ALL') return 'All statuses';
  return value.charAt(0) + value.slice(1).toLowerCase();
}

export default function Orders() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('ALL');

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return mockOrders.filter((order) => {
      if (status !== 'ALL' && order.status !== status) return false;
      if (term && !`${order.id} ${order.buyer} ${order.listing}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [query, status]);

  const awaiting = mockOrders.filter((order) => order.status === 'PENDING').length;
  const orderValue = mockOrders.reduce((sum, order) => sum + order.total, 0);

  const columns = [
    {
      key: 'id',
      header: 'Order',
      sortable: true,
      render: (order) => (
        <Link
          to={`/orders/${order.id}`}
          className="font-semibold text-slate-900 transition hover:text-indigo-600 focus:outline-none focus-visible:underline"
        >
          {order.id}
        </Link>
      ),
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
          {formatNumber(order.qty)} {order.unit}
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
    { key: 'status', header: 'Status', sortable: true, render: (order) => <Badge status={order.status} /> },
    { key: 'date', header: 'Date', sortable: true, render: (order) => formatDate(order.date) },
  ];

  const getActions = (order) => [
    { label: 'Track order', icon: Eye, onClick: () => navigate(`/orders/${order.id}`) },
    { label: 'Message buyer', icon: MessageSquare, onClick: () => navigate('/messages') },
    {
      label: 'Download invoice',
      icon: FileText,
      onClick: () => showToast(`Invoice for ${order.id} is being prepared.`, 'info'),
    },
  ];

  const clearFilters = () => {
    setQuery('');
    setStatus('ALL');
  };

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Orders</h1>
          <p className="mt-1 text-sm text-slate-500">Every order placed on your listings, with live delivery status.</p>
        </div>
        <Button
          variant="secondary"
          icon={Download}
          onClick={() => showToast('Your orders export is being prepared.', 'info')}
        >
          Export orders
        </Button>
      </div>

      <section aria-label="Order metrics" className="mb-8 grid gap-6 sm:grid-cols-3">
        <StatCard label="Total orders" value={mockOrders.length} icon={ShoppingCart} />
        <StatCard label="Awaiting confirmation" value={awaiting} icon={Clock} />
        <StatCard label="Order value" value={formatPKR(orderValue)} icon={Wallet} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 p-6 pb-4 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by order ID, buyer or listing"
              aria-label="Search orders"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label htmlFor="order-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="order-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-transparent focus:ring-2 focus:ring-indigo-500 sm:w-48"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {statusLabel(option)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {rows.length > 0 ? (
          <DataTable
            columns={columns}
            rows={rows}
            rowKey="id"
            getActions={getActions}
            initialSort={{ key: 'date', direction: 'desc' }}
          />
        ) : (
          <div className="border-t border-slate-200">
            <EmptyState
              bordered={false}
              icon={SearchX}
              title="No orders match your filters"
              description="Try a different search term or status, or clear the filters to see all of your orders."
              action={{ label: 'Clear filters', onClick: clearFilters }}
            />
          </div>
        )}
      </section>
    </div>
  );
}