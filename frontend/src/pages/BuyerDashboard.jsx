import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, PackageCheck, ShoppingCart, Store, Truck, Wallet } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import StatCard from '../components/ui/StatCard';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatNumber, formatPKR } from '../utils/format';

const PURCHASES = [
  { id: 'PUR-3104', seller: 'Faisalabad Fabrics Wholesale', listing: 'Cotton Lawn Repack (Grade A)', qty: 120, unit: 'meters', total: 14400, status: 'PENDING', date: '2026-12-03' },
  { id: 'PUR-3102', seller: 'Lahore Textiles', listing: 'Premium Cotton Surplus', qty: 200, unit: 'meters', total: 18000, status: 'DISPATCHED', date: '2026-12-01' },
  { id: 'PUR-3099', seller: 'Karachi Silks', listing: 'Silk Scraps (Bulk)', qty: 40, unit: 'meters', total: 10000, status: 'DELIVERED', date: '2026-11-27' },
  { id: 'PUR-3095', seller: 'Sialkot Denim Co.', listing: 'Denim Off-Cuts', qty: 150, unit: 'meters', total: 11250, status: 'COMPLETED', date: '2026-11-21' },
];

export default function BuyerDashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { currentUser } = useAuth();
  const [purchases, setPurchases] = useState(PURCHASES);

  const totalSpent = useMemo(() => purchases.reduce((sum, p) => sum + p.total, 0), [purchases]);
  const pending = purchases.filter((p) => p.status === 'PENDING').length;
  const active = purchases.filter((p) => p.status === 'DISPATCHED').length;

  const columns = [
    { key: 'id', header: 'Order ID', sortable: true, render: (p) => <span className="font-semibold text-slate-900">{p.id}</span> },
    { key: 'seller', header: 'Seller', sortable: true, render: (p) => <span className="font-medium text-slate-900">{p.seller}</span> },
    { key: 'listing', header: 'Listing', sortable: true },
    {
      key: 'qty',
      header: 'Quantity',
      sortable: true,
      align: 'right',
      render: (p) => (
        <span className="tabular-nums">
          {formatNumber(p.qty)} {p.unit}
        </span>
      ),
    },
    { key: 'total', header: 'Total', sortable: true, align: 'right', render: (p) => <span className="font-semibold tabular-nums text-slate-900">{formatPKR(p.total)}</span> },
    { key: 'status', header: 'Status', sortable: true, render: (p) => <Badge status={p.status} /> },
    { key: 'date', header: 'Date', sortable: true, render: (p) => formatDate(p.date) },
  ];

  const getActions = (purchase) => [
    { label: 'View details', icon: Eye, onClick: () => showToast(`${purchase.id}: ${purchase.listing} from ${purchase.seller}.`, 'info') },
    {
      label: 'Mark as received',
      icon: PackageCheck,
      hidden: purchase.status !== 'DISPATCHED',
      onClick: () => {
        setPurchases((list) => list.map((p) => (p.id === purchase.id ? { ...p, status: 'DELIVERED' } : p)));
        showToast(`${purchase.id} marked as received.`, 'success');
      },
    },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome back, {currentUser.name}</h1>
          <p className="mt-1 text-sm text-slate-500">Your purchases and deliveries at a glance.</p>
        </div>
        <Button icon={Store} onClick={() => navigate('/marketplace')}>
          Browse marketplace
        </Button>
      </div>

      <section aria-label="Purchase metrics" className="mb-8 grid gap-6 sm:grid-cols-3">
        <StatCard label="Total spent" value={formatPKR(totalSpent)} icon={Wallet} />
        <StatCard label="Pending purchases" value={pending} icon={ShoppingCart} />
        <StatCard label="Active deliveries" value={active} icon={Truck} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="p-6 pb-4">
          <h2 className="text-xl font-semibold text-slate-900">My purchases</h2>
          <p className="mt-1 text-sm text-slate-500">Orders you placed with wholesalers and factories.</p>
        </div>
        <DataTable columns={columns} rows={purchases} rowKey="id" getActions={getActions} initialSort={{ key: 'date', direction: 'desc' }} />
      </section>
    </div>
  );
}