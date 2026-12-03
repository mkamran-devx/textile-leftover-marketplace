import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, SearchX, SlidersHorizontal, X } from 'lucide-react';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import FilterPanel from '../components/marketplace/FilterPanel';
import ListingCard from '../components/marketplace/ListingCard';
import QuickBuyModal from '../components/marketplace/QuickBuyModal';
import { mockListings } from '../data/mockData';
import { formatNumber, formatPKR } from '../utils/format';

const PRICE_CEILING = Math.ceil(Math.max(...mockListings.map((l) => l.price)) / 50) * 50;

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Highest rated seller' },
  { value: 'qty', label: 'Most stock available' },
];

const DEFAULT_FILTERS = {
  types: [],
  grades: [],
  maxPrice: PRICE_CEILING,
  minQty: 0,
  topRated: false,
};

const SORTERS = {
  featured: (a, b) => a.id - b.id,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.sellerRating - a.sellerRating,
  qty: (a, b) => b.qty - a.qty,
};

export default function Marketplace() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState('featured');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [saved, setSaved] = useState([]);
  const [buying, setBuying] = useState(null);

  const setQuery = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const patchFilters = (patch) => setFilters((current) => ({ ...current, ...patch }));
  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const fabricTypes = useMemo(() => {
    const counts = {};
    mockListings.forEach((l) => {
      counts[l.fabricType] = (counts[l.fabricType] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    return mockListings
      .filter((l) => {
        if (term && !`${l.title} ${l.fabricType} ${l.seller}`.toLowerCase().includes(term)) return false;
        if (filters.types.length && !filters.types.includes(l.fabricType)) return false;
        if (filters.grades.length && !filters.grades.includes(l.grade)) return false;
        if (l.price > filters.maxPrice) return false;
        if (l.qty < filters.minQty) return false;
        if (filters.topRated && l.sellerRating < 4.6) return false;
        return true;
      })
      .sort(SORTERS[sort]);
  }, [query, filters, sort]);

  const chips = [
    ...filters.types.map((name) => ({
      key: `type-${name}`,
      label: name,
      remove: () => patchFilters({ types: filters.types.filter((t) => t !== name) }),
    })),
    ...filters.grades.map((grade) => ({
      key: `grade-${grade}`,
      label: `Grade ${grade}`,
      remove: () => patchFilters({ grades: filters.grades.filter((g) => g !== grade) }),
    })),
    ...(filters.maxPrice < PRICE_CEILING
      ? [{ key: 'price', label: `Up to ${formatPKR(filters.maxPrice)} / m`, remove: () => patchFilters({ maxPrice: PRICE_CEILING }) }]
      : []),
    ...(filters.minQty > 0
      ? [{ key: 'qty', label: `${formatNumber(filters.minQty)}+ meters`, remove: () => patchFilters({ minQty: 0 }) }]
      : []),
    ...(filters.topRated ? [{ key: 'rated', label: 'Rated 4.6+', remove: () => patchFilters({ topRated: false }) }] : []),
  ];

  const clearEverything = () => {
    resetFilters();
    setQuery('');
  };

  const toggleSave = (listing) => {
    const isSaved = saved.includes(listing.id);
    setSaved((list) => (isSaved ? list.filter((id) => id !== listing.id) : [...list, listing.id]));
    showToast(isSaved ? `${listing.title} removed from saved.` : `${listing.title} saved to your shortlist.`, 'info');
  };

  const negotiate = (listing) => {
    showToast(`Starting AI negotiation with ${listing.seller}.`, 'info');
    navigate(`/negotiations?listing=${listing.id}`);
  };

  const confirmOrder = ({ listing, qty, city, total }) => {
    setBuying(null);
    showToast(
      `Order placed: ${formatNumber(qty)} meters of ${listing.title} to ${city} for ${formatPKR(total)}.`,
      'success'
    );
  };

  const filterProps = {
    fabricTypes,
    filters,
    priceCeiling: PRICE_CEILING,
    activeCount: chips.length,
    onChange: patchFilters,
    onReset: resetFilters,
  };

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Marketplace</h1>
          <p className="mt-1 text-sm text-slate-500">
            Surplus rolls, cut lengths and graded fabric from verified factories and wholesalers.
          </p>
        </div>
        <Button variant="secondary" icon={Plus} onClick={() => navigate('/listings/new')}>
          List your stock
        </Button>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by fabric, listing or seller"
            aria-label="Search listings"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            icon={SlidersHorizontal}
            className="lg:hidden"
            onClick={() => setDrawerOpen(true)}
          >
            Filters{chips.length > 0 ? ` (${chips.length})` : ''}
          </Button>
          <div className="flex-1 sm:flex-none">
            <label htmlFor="sort" className="sr-only">
              Sort listings
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-transparent focus:ring-2 focus:ring-indigo-500 sm:w-56"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        <aside aria-label="Filters" className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <FilterPanel {...filterProps} idPrefix="desk" />
          </div>
        </aside>

        <section aria-label="Listings" className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="mr-2 text-sm text-slate-500">
              Showing <span className="font-semibold text-slate-900">{results.length}</span> of {mockListings.length}{' '}
              listings
              {query.trim() && (
                <>
                  {' '}
                  for <span className="font-semibold text-slate-900">&ldquo;{query.trim()}&rdquo;</span>
                </>
              )}
            </p>
            {chips.map((chip) => (
              <span
                key={chip.key}
                className="inline-flex items-center gap-1 rounded-full bg-indigo-50 py-1 pl-3 pr-1.5 text-xs font-semibold text-indigo-700"
              >
                {chip.label}
                <button
                  type="button"
                  onClick={chip.remove}
                  aria-label={`Remove filter ${chip.label}`}
                  className="rounded-full p-0.5 transition hover:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>

          {results.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  saved={saved.includes(listing.id)}
                  onToggleSave={toggleSave}
                  onBuy={setBuying}
                  onNegotiate={negotiate}
                  onOpen={(item) => navigate(`/listings/${item.id}`)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No listings match your search"
              description="Try a different fabric name, widen the price range, or clear your filters to see everything available."
              action={{ label: 'Clear search and filters', onClick: clearEverything }}
              secondaryAction={{ label: 'List your own stock', onClick: () => navigate('/listings/new') }}
            />
          )}
        </section>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <p className="text-sm font-semibold text-slate-900">Refine results</p>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <FilterPanel {...filterProps} idPrefix="mob" />
            </div>
            <div className="border-t border-slate-200 bg-slate-50 p-4">
              <Button fullWidth onClick={() => setDrawerOpen(false)}>
                Show {results.length} {results.length === 1 ? 'listing' : 'listings'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {buying && <QuickBuyModal listing={buying} onClose={() => setBuying(null)} onConfirm={confirmOrder} />}
    </div>
  );
}