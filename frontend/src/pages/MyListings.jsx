import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Eye, Package, PackageCheck, Pause, Play, Plus, Scale, Search, SearchX, Send, Trash2, Wallet } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import StatCard from '../components/ui/StatCard';
import { useToast } from '../components/ui/Toast';
import { mockListings } from '../data/mockData';
import { formatDate, formatNumber, formatPKR } from '../utils/format';
import { todayISO } from '../utils/verification';

// [title, fabric, qty, price, status, views, offers, listed on]
const SEED = [
  ['Premium Cotton Surplus', 'Cotton', 500, 90, 'ACTIVE', 412, 1, '2026-11-24'],
  ['Combed Lawn Remnants', 'Lawn', 240, 110, 'ACTIVE', 188, 0, '2026-11-22'],
  ['Cambric Rolls (Grade B)', 'Cambric', 380, 70, 'ACTIVE', 164, 0, '2026-11-20'],
  ['Chiffon Remnants', 'Chiffon', 80, 130, 'ACTIVE', 97, 1, '2026-11-19'],
  ['Printed Lawn Seconds', 'Lawn', 620, 85, 'ACTIVE', 231, 0, '2026-11-17'],
  ['Plain Poplin Rolls', 'Cotton', 900, 65, 'ACTIVE', 305, 0, '2026-11-15'],
  ['Dyed Khaddar Off-Cuts', 'Khaddar', 150, 95, 'ACTIVE', 76, 0, '2026-11-12'],
  ['Cotton Twill Lot', 'Cotton', 720, 78, 'ACTIVE', 142, 0, '2026-11-10'],
  ['Voile Overrun', 'Cambric', 410, 88, 'ACTIVE', 119, 0, '2026-11-08'],
  ['Slub Cotton Bundles', 'Cotton', 260, 72, 'ACTIVE', 88, 0, '2026-11-05'],
  ['Embroidered Lawn Pieces', 'Lawn', 190, 160, 'ACTIVE', 203, 0, '2026-11-03'],
  ['Cotton Linen Mix', 'Linen', 330, 105, 'ACTIVE', 91, 0, '2026-10-30'],
  ['Winter Khaddar Blend', 'Khaddar', 0, 150, 'SOLD_OUT', 356, 0, '2026-10-12'],
  ['Poplin Colour Lot', 'Cotton', 500, 82, 'DRAFT', 0, 0, '2026-12-02'],
];

const INITIAL_ROWS = SEED.map(([title, fabricType, qty, price, status, views, offers, listedOn], index) => ({
  id: `L-${String(index + 1).padStart(2, '0')}`,
  listingId: index === 0 ? 1 : null,
  title,
  fabricType,
  qty,
  price,
  status,
  views,
  offers,
  listedOn,
  image: mockListings[index % mockListings.length].image,
}));

const STATUS_BADGE = {
  ACTIVE: { status: 'APPROVED', label: 'Active' },
  PAUSED: { status: 'PENDING', label: 'Paused' },
  SOLD_OUT: { status: 'COMPLETED', label: 'Sold out' },
  DRAFT: { status: 'DRAFT', label: 'Draft' },
};

const TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'PAUSED', label: 'Paused' },
  { key: 'DRAFT', label: 'Drafts' },
  { key: 'SOLD_OUT', label: 'Sold out' },
];

const LOW_STOCK = 100;

export default function MyListings() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [rows, setRows] = useState(INITIAL_ROWS);
  const [tab, setTab] = useState('ALL');
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState(null);

  const closeDelete = useCallback(() => setDeleting(null), []);

  const active = rows.filter((row) => row.status === 'ACTIVE');
  const totalViews = rows.reduce((sum, row) => sum + row.views, 0);
  const openOffers = rows.reduce((sum, row) => sum + row.offers, 0);
  const stockValue = active.reduce((sum, row) => sum + row.qty * row.price, 0);

  const counts = useMemo(() => {
    const result = { ALL: rows.length };
    TABS.slice(1).forEach(({ key }) => {
      result[key] = rows.filter((row) => row.status === key).length;
    });
    return result;
  }, [rows]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (tab !== 'ALL' && row.status !== tab) return false;
      if (term && !`${row.title} ${row.fabricType}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [rows, tab, query]);

  const update = (id, changes, message, tone = 'success') => {
    setRows((list) => list.map((row) => (row.id === id ? { ...row, ...changes } : row)));
    showToast(message, tone);
  };

  const confirmDelete = () => {
    const target = deleting;
    setRows((list) => list.filter((row) => row.id !== target.id));
    setDeleting(null);
    showToast(`${target.title} was deleted.`, 'info');
  };

  const columns = [
    {
      key: 'title',
      header: 'Listing',
      sortable: true,
      render: (row) => (
        <span className="flex items-center gap-3">
          <span className="h-10 w-10 shrink-0 rounded-lg border border-slate-200" style={{ background: row.image }} />
          <span>
            <span className="block font-semibold text-slate-900">{row.title}</span>
            <span className="block text-xs text-slate-500">{row.fabricType}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'qty',
      header: 'Stock',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="tabular-nums">
          {formatNumber(row.qty)} m
          {row.status === 'ACTIVE' && row.qty <= LOW_STOCK && <span className="ml-2 text-xs font-semibold text-amber-600">Low</span>}
        </span>
      ),
    },
    {
      key: 'price',
      header: 'Price / m',
      sortable: true,
      align: 'right',
      render: (row) => <span className="font-semibold tabular-nums text-slate-900">{formatPKR(row.price)}</span>,
    },
    {
      key: 'views',
      header: 'Views',
      sortable: true,
      align: 'right',
      render: (row) => <span className="tabular-nums">{formatNumber(row.views)}</span>,
    },
    {
      key: 'offers',
      header: 'Offers',
      sortable: true,
      align: 'right',
      render: (row) => <span className="tabular-nums">{row.offers}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <Badge status={STATUS_BADGE[row.status].status} label={STATUS_BADGE[row.status].label} />,
    },
    { key: 'listedOn', header: 'Listed', sortable: true, render: (row) => formatDate(row.listedOn) },
  ];

  const getActions = (row) => [
    { label: 'View listing', icon: Eye, hidden: !row.listingId, onClick: () => navigate(`/listings/${row.listingId}`) },
    {
      label: 'Publish draft',
      icon: Send,
      hidden: row.status !== 'DRAFT',
      onClick: () => update(row.id, { status: 'ACTIVE', listedOn: todayISO() }, `${row.title} is now live on the marketplace.`),
    },
    {
      label: 'Pause listing',
      icon: Pause,
      hidden: row.status !== 'ACTIVE',
      onClick: () => update(row.id, { status: 'PAUSED' }, `${row.title} paused. Buyers can no longer see it.`, 'info'),
    },
    {
      label: 'Resume listing',
      icon: Play,
      hidden: row.status !== 'PAUSED',
      onClick: () => update(row.id, { status: 'ACTIVE' }, `${row.title} is visible to buyers again.`),
    },
    {
      label: 'Mark as sold out',
      icon: PackageCheck,
      hidden: !['ACTIVE', 'PAUSED'].includes(row.status),
      onClick: () => update(row.id, { status: 'SOLD_OUT', qty: 0 }, `${row.title} marked as sold out.`, 'info'),
    },
    {
      label: 'Duplicate as new listing',
      icon: Copy,
      onClick: () => {
        showToast(`Starting a new listing based on ${row.title}.`, 'info');
        navigate('/listings/new');
      },
    },
    { label: 'Delete listing', icon: Trash2, danger: true, onClick: () => setDeleting(row) },
  ];

  const clearFilters = () => {
    setTab('ALL');
    setQuery('');
  };

  const tabLabel = TABS.find((item) => item.key === tab).label.toLowerCase();
  let empty = {
    icon: Package,
    title: 'You have not listed any stock yet',
    description: 'Publish your first surplus roll or cut length so verified buyers can find it and start ordering.',
    action: { label: 'Create listing', icon: Plus, onClick: () => navigate('/listings/new') },
  };
  if (query.trim()) {
    empty = {
      icon: SearchX,
      title: 'No listings match your search',
      description: 'Try a different fabric or title, or clear the search to see all of your listings.',
      action: { label: 'Clear filters', onClick: clearFilters },
    };
  } else if (rows.length > 0) {
    empty = {
      icon: Package,
      title: `No ${tabLabel} listings`,
      description: 'Nothing is in this view right now. Switch back to all listings to see everything.',
      action: { label: 'Show all listings', onClick: clearFilters },
    };
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Listings</h1>
          <p className="mt-1 text-sm text-slate-500">Manage the surplus stock you have on the marketplace.</p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/listings/new')}>
          New listing
        </Button>
      </div>

      <section aria-label="Listing metrics" className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active listings" value={active.length} icon={Package} />
        <StatCard label="Total views" value={formatNumber(totalViews)} icon={Eye} />
        <StatCard label="Open offers" value={openOffers} icon={Scale} />
        <StatCard label="Active stock value" value={formatPKR(stockValue)} icon={Wallet} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-6 pb-4">
          <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="Filter listings by status">
            {TABS.map(({ key, label }) => (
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
                  {counts[key]}
                </span>
              </button>
            ))}
          </div>

          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your listings by title or fabric"
              aria-label="Search your listings"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {visible.length > 0 ? (
          <DataTable columns={columns} rows={visible} rowKey="id" getActions={getActions} initialSort={{ key: 'listedOn', direction: 'desc' }} />
        ) : (
          <div className="border-t border-slate-200">
            <EmptyState bordered={false} icon={empty.icon} title={empty.title} description={empty.description} action={empty.action} />
          </div>
        )}
      </section>

      {deleting && (
        <Modal
          title="Delete this listing?"
          description="Buyers will no longer be able to find it. Existing orders are not affected."
          onClose={closeDelete}
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={closeDelete}>
                Keep listing
              </Button>
              <Button variant="danger" icon={Trash2} onClick={confirmDelete}>
                Delete listing
              </Button>
            </>
          }
        >
          <p className="text-sm text-slate-700">
            <span className="font-semibold text-slate-900">{deleting.title}</span> and its {formatNumber(deleting.views)} views will be removed
            permanently. If you only need a break, pause it instead.
          </p>
        </Modal>
      )}
    </div>
  );
}