import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronRight,
  ClipboardCheck,
  Heart,
  Info,
  Package,
  PackageCheck,
  SearchX,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Wallet,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import ImageGallery from '../components/listing/ImageGallery';
import QuantitySelector from '../components/listing/QuantitySelector';
import SellerCard from '../components/listing/SellerCard';
import QuickBuyModal from '../components/marketplace/QuickBuyModal';
import { mockListings } from '../data/mockData';
import { listingDetails, sellerProfiles } from '../data/listingDetails';
import { formatDate, formatNumber, formatPKR } from '../utils/format';
import { MIN_ORDER, validateQty } from '../utils/order';

const LOW_STOCK_THRESHOLD = 100;
const OPENING_OFFER_RATIO = 0.93;

const TERMS = [
  {
    icon: PackageCheck,
    title: 'Stock reserved on confirmation',
    text: 'Your meters are held the moment the seller confirms the order.',
  },
  {
    icon: Wallet,
    title: 'Payment arranged with the seller',
    text: 'Agree on payment terms directly after confirmation.',
  },
  {
    icon: Truck,
    title: 'Manual delivery tracking',
    text: 'The seller updates dispatch and delivery status on your order.',
  },
  {
    icon: ClipboardCheck,
    title: 'Review after delivery',
    text: 'Rate the seller and the fabric once your order arrives.',
  },
];

/**
 * Compact card for a related listing.
 * @param {{ listing: { id: number, title: string, fabricType: string, price: number, image: string, seller: string } }} props
 */
function RelatedCard({ listing }) {
  return (
    <Link
      to={`/listings/${listing.id}`}
      className="group block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <div className="h-24" style={{ background: listing.image }} />
      <div className="p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{listing.fabricType}</p>
        <h3 className="mt-1 truncate text-sm font-semibold text-slate-900">{listing.title}</h3>
        <p className="mt-1 truncate text-sm text-slate-500">{listing.seller}</p>
        <p className="mt-3 flex items-center justify-between text-sm font-bold tabular-nums text-slate-900">
          {formatPKR(listing.price)} / m
          <ChevronRight size={16} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
        </p>
      </div>
    </Link>
  );
}

RelatedCard.propTypes = {
  listing: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    fabricType: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    image: PropTypes.string.isRequired,
    seller: PropTypes.string.isRequired,
  }).isRequired,
};

/**
 * Detail view for a single, existing listing.
 * @param {{ listing: object }} props
 */
function ListingDetailView({ listing }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const details = listingDetails[listing.id];
  const seller = sellerProfiles[listing.seller];

  const [qty, setQty] = useState(String(Math.min(100, listing.qty)));
  const [touched, setTouched] = useState(false);
  const [saved, setSaved] = useState(false);
  const [buying, setBuying] = useState(false);

  const qtyError = validateQty(qty, listing.qty);
  const showError = touched ? qtyError : '';
  const total = qtyError ? 0 : Number(qty) * listing.price;
  const lowStock = listing.qty <= LOW_STOCK_THRESHOLD;
  const gradeStatus = listing.grade === 'A' ? 'APPROVED' : 'CONFIRMED';
  const openingOffer = Math.round(listing.price * OPENING_OFFER_RATIO);

  const related = useMemo(
    () =>
      mockListings
        .filter((l) => l.id !== listing.id)
        .sort((a, b) => Math.abs(a.price - listing.price) - Math.abs(b.price - listing.price))
        .slice(0, 3),
    [listing]
  );

  const specs = [
    { label: 'Fabric type', value: listing.fabricType },
    { label: 'Composition', value: details.composition },
    { label: 'Width', value: details.width },
    { label: 'Weight', value: details.weight },
    { label: 'Finish', value: details.finish },
    { label: 'Colour', value: details.color },
    { label: 'Format', value: details.format },
    { label: 'Quality grade', value: listing.grade === 'A' ? 'Grade A, first quality' : 'Grade B, minor defects' },
    { label: 'Ships from', value: details.city },
    { label: 'Listed on', value: formatDate(details.postedOn) },
  ];

  const handleQtyChange = (value) => {
    setQty(value);
    setTouched(true);
  };

  const toggleSave = () => {
    setSaved((s) => !s);
    showToast(saved ? `${listing.title} removed from saved.` : `${listing.title} saved to your shortlist.`, 'info');
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Listing link copied to your clipboard.', 'success');
    } catch {
      showToast('Could not copy the link. Copy it from the address bar instead.', 'error');
    }
  };

  const negotiate = () => {
    const suffix = qtyError ? '' : `&qty=${qty}`;
    showToast(`Starting AI negotiation with ${listing.seller}.`, 'info');
    navigate(`/negotiations?listing=${listing.id}${suffix}`);
  };

  const confirmOrder = ({ qty: orderQty, city, total: orderTotal }) => {
    setBuying(false);
    showToast(
      `Order placed: ${formatNumber(orderQty)} meters of ${listing.title} to ${city} for ${formatPKR(orderTotal)}.`,
      'success'
    );
  };

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-sm text-slate-500">
        <Link to="/marketplace" className="transition hover:text-slate-900">
          Marketplace
        </Link>
        <ChevronRight size={16} className="text-slate-400" />
        <span className="truncate font-medium text-slate-700">{listing.title}</span>
      </nav>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge status="CONFIRMED" label={listing.fabricType} />
            <Badge status={gradeStatus} label={`Grade ${listing.grade}`} />
            {lowStock && <Badge status="PENDING" label="Limited stock" />}
          </div>
          <h1 className="text-3xl font-bold text-slate-900">{listing.title}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
            <BadgeCheck size={16} className="text-emerald-600" />
            Sold by <span className="font-medium text-slate-700">{listing.seller}</span>, listed{' '}
            {formatDate(details.postedOn)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={Heart} onClick={toggleSave} className={saved ? 'text-rose-600' : ''}>
            {saved ? 'Saved' : 'Save'}
          </Button>
          <Button variant="secondary" icon={Share2} onClick={share}>
            Share
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-5 lg:grid-rows-[auto_1fr] lg:items-start">
        <div className="lg:col-span-3 lg:col-start-1 lg:row-start-1">
          <ImageGallery gradient={listing.image} title={listing.title} />
        </div>

        <aside className="space-y-6 lg:col-span-2 lg:col-start-4 lg:row-span-2 lg:row-start-1">
          <section aria-label="Purchase" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Listed price</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900">
              {formatPKR(listing.price)}
              <span className="ml-1.5 text-sm font-medium text-slate-500">per meter</span>
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
              <Package size={16} />
              <span className="font-semibold tabular-nums text-slate-700">{formatNumber(listing.qty)}</span>{' '}
              {listing.unit} available, minimum order {MIN_ORDER}
            </p>

            <div className="mt-6">
              <QuantitySelector
                id="detail-qty"
                value={qty}
                onChange={handleQtyChange}
                onBlur={() => setTouched(true)}
                min={MIN_ORDER}
                max={listing.qty}
                unit={listing.unit}
                error={showError}
              />
            </div>

            <div className="mt-6 rounded-lg border border-slate-200 p-4">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>
                  {qtyError ? 'Quantity' : formatNumber(qty)} {qtyError ? '' : 'm'}
                  {!qtyError && <> x {formatPKR(listing.price)}</>}
                </span>
                <span className="tabular-nums">{total ? formatPKR(total) : '--'}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
                <span className="text-sm font-semibold text-slate-900">Order total</span>
                <span className="text-2xl font-bold tabular-nums text-slate-900">{total ? formatPKR(total) : '--'}</span>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <Button fullWidth disabled={Boolean(qtyError)} onClick={() => setBuying(true)}>
                Buy Now
              </Button>
              <Button fullWidth variant="ai" onClick={negotiate}>
                AI Negotiate
              </Button>
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-indigo-100 bg-indigo-50 p-3">
              <Sparkles size={16} className="mt-0.5 shrink-0 text-indigo-600" />
              <p className="text-sm text-slate-700">
                Suggested opening offer:{' '}
                <span className="font-semibold tabular-nums text-slate-900">{formatPKR(openingOffer)} per meter</span>.
                Larger orders give you more room to negotiate.
              </p>
            </div>

            <p className="mt-5 flex items-start gap-2 text-xs text-slate-500">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" />
              This seller was verified against NTN and CNIC records by the TextileLink admin team.
            </p>
          </section>

          <SellerCard
            name={listing.seller}
            rating={listing.sellerRating}
            profile={seller}
            onMessage={() => {
              showToast(`Opening your conversation with ${listing.seller}.`, 'info');
              navigate('/messages');
            }}
            onViewReviews={() => navigate(`/reviews?seller=${encodeURIComponent(listing.seller)}`)}
          />
        </aside>

        <div className="space-y-6 lg:col-span-3 lg:col-start-1 lg:row-start-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">About this listing</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{details.description}</p>
            <div className="mt-5 flex items-start gap-2.5 rounded-lg bg-slate-50 p-3">
              <Info size={16} className="mt-0.5 shrink-0 text-blue-600" />
              <p className="text-sm text-slate-700">
                <span className="font-semibold text-slate-900">Why it is surplus:</span> {details.sourceNote}
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Specifications</h2>
            <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {specs.map(({ label, value }) => (
                <div key={label} className="flex items-baseline justify-between gap-4 border-b border-slate-100 py-3">
                  <dt className="text-sm text-slate-500">{label}</dt>
                  <dd className="text-right text-sm font-semibold text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Ordering and delivery</h2>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2">
              {TERMS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Icon size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{title}</p>
                    <p className="mt-0.5 text-sm text-slate-500">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section aria-label="Related listings" className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">More fabric you may like</h2>
          <Button variant="ghost" onClick={() => navigate('/marketplace')}>
            Browse all
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {related.map((item) => (
            <RelatedCard key={item.id} listing={item} />
          ))}
        </div>
      </section>

      {buying && (
        <QuickBuyModal
          listing={listing}
          initialQty={Number(qty)}
          onClose={() => setBuying(false)}
          onConfirm={confirmOrder}
        />
      )}
    </div>
  );
}

ListingDetailView.propTypes = {
  listing: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    fabricType: PropTypes.string.isRequired,
    qty: PropTypes.number.isRequired,
    unit: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    grade: PropTypes.string.isRequired,
    seller: PropTypes.string.isRequired,
    sellerRating: PropTypes.number.isRequired,
    image: PropTypes.string.isRequired,
  }).isRequired,
};

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const listing = mockListings.find((item) => String(item.id) === id);

  if (!listing) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Listing Detail</h1>
        <div className="mt-8">
          <EmptyState
            icon={SearchX}
            title="This listing is no longer available"
            description="It may have sold out or been removed by the seller. Browse the marketplace to find similar fabric."
            action={{ label: 'Back to marketplace', icon: ArrowLeft, onClick: () => navigate('/marketplace') }}
          />
        </div>
      </div>
    );
  }

  return <ListingDetailView key={listing.id} listing={listing} />;
}