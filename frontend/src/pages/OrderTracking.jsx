import { useCallback, useReducer, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  MessageSquare,
  PackageCheck,
  SearchX,
  Star,
  Truck,
  XCircle,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import DeliveryCard from '../components/order/DeliveryCard';
import OrderSummary from '../components/order/OrderSummary';
import OrderTimeline from '../components/order/OrderTimeline';
import { CancelModal, DispatchModal, ReviewModal } from '../components/order/OrderModals';
import SellerCard from '../components/listing/SellerCard';
import { mockListings, mockOrders } from '../data/mockData';
import { orderDetails } from '../data/orderDetails';
import { sellerProfiles } from '../data/listingDetails';
import { createInitialState, orderReducer } from '../utils/orderFlow';
import { formatDate, formatNumber } from '../utils/format';

const ROLES = [
  { key: 'seller', label: 'Seller' },
  { key: 'buyer', label: 'Buyer' },
];

const PANEL_TONES = {
  info: { wrap: 'border-blue-200 bg-blue-50', icon: 'text-blue-600', title: 'text-blue-900', text: 'text-blue-800' },
  warning: { wrap: 'border-amber-200 bg-amber-50', icon: 'text-amber-600', title: 'text-amber-900', text: 'text-amber-800' },
  success: { wrap: 'border-emerald-200 bg-emerald-50', icon: 'text-emerald-600', title: 'text-emerald-900', text: 'text-emerald-800' },
  danger: { wrap: 'border-rose-200 bg-rose-50', icon: 'text-rose-600', title: 'text-rose-900', text: 'text-rose-800' },
};

/**
 * Full tracking view for one order.
 * @param {{ order: object, details: object }} props
 */
function OrderView({ order, details }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [role, setRole] = useState('seller');
  const [state, dispatch] = useReducer(orderReducer, null, () => createInitialState(details, order.status));
  const [modal, setModal] = useState(null);

  const { status, shipment, events, review } = state;
  const listing = mockListings.find((item) => item.title === order.listing) || null;
  const unitPrice = order.total / order.qty;
  const sellerProfile = sellerProfiles[details.seller];
  const sellerRating = mockListings.find((item) => item.seller === details.seller)?.sellerRating ?? 4.8;
  const deliveredEvent = [...events].reverse().find((event) => event.status === 'DELIVERED');

  const closeModal = useCallback(() => setModal(null), []);
  const send = (action) => dispatch({ ...action, time: new Date().toISOString() });

  const messageParty = () => {
    showToast(
      role === 'seller' ? `Opening your conversation with ${order.buyer}.` : `Opening your conversation with ${details.seller}.`,
      'info'
    );
    navigate('/messages');
  };

  const copyTracking = async () => {
    try {
      await navigator.clipboard.writeText(shipment.trackingNo);
      showToast('Tracking number copied to your clipboard.', 'success');
    } catch {
      showToast('Could not copy automatically. Select the number and copy it manually.', 'error');
    }
  };

  const confirmOrder = () => {
    send({ type: 'CONFIRM' });
    showToast(`${order.id} confirmed. Stock has been reserved for ${order.buyer}.`, 'success');
  };

  const dispatchOrder = ({ courier, trackingNo, eta }) => {
    send({ type: 'DISPATCH', courier, trackingNo, eta });
    setModal(null);
    showToast(`${order.id} dispatched with ${courier}. ${order.buyer} has been notified.`, 'success');
  };

  const deliverOrder = () => {
    send({ type: 'DELIVER', by: role });
    showToast(
      role === 'buyer'
        ? `Receipt confirmed for ${order.id}. You can now review the seller.`
        : `${order.id} marked as delivered. ${order.buyer} can now leave a review.`,
      'success'
    );
  };

  const submitReview = ({ rating, comment }) => {
    send({ type: 'REVIEW', rating, comment });
    setModal(null);
    showToast('Thanks for your review. This order is now complete.', 'success');
  };

  const cancelOrder = (reason) => {
    send({ type: 'CANCEL', by: role, reason });
    setModal(null);
    showToast(`${order.id} was cancelled and the reserved stock released.`, 'error');
  };

  const getPanel = () => {
    if (status === 'CANCELLED') {
      return {
        tone: 'danger',
        icon: XCircle,
        title: 'This order was cancelled',
        text: state.cancelReason
          ? `Reason: ${state.cancelReason.toLowerCase()}. Any reserved stock has been released.`
          : 'Any reserved stock has been released.',
        actions: [],
      };
    }

    const message = { label: role === 'seller' ? 'Message buyer' : 'Message seller', icon: MessageSquare, variant: 'secondary', onClick: messageParty };
    const cancel = { label: role === 'seller' ? 'Decline order' : 'Cancel order', icon: XCircle, variant: 'secondary', onClick: () => setModal('cancel') };
    const reviews = {
      label: 'View reviews',
      icon: Star,
      variant: 'secondary',
      onClick: () => navigate(role === 'seller' ? '/reviews' : `/reviews?seller=${encodeURIComponent(details.seller)}`),
    };

    if (role === 'seller') {
      switch (status) {
        case 'PENDING':
          return {
            tone: 'warning',
            icon: Clock,
            title: 'New order awaiting your confirmation',
            text: `Confirm to reserve ${formatNumber(order.qty)} ${order.unit} for ${order.buyer}. The buyer is notified straight away.`,
            actions: [{ label: 'Confirm order', icon: CheckCircle2, variant: 'primary', onClick: confirmOrder }, cancel],
          };
        case 'CONFIRMED':
          return {
            tone: 'info',
            icon: PackageCheck,
            title: 'Stock reserved and ready to dispatch',
            text: 'Hand the goods to a courier, then add the tracking details so the buyer can follow along.',
            actions: [
              { label: 'Mark as dispatched', icon: Truck, variant: 'primary', onClick: () => setModal('dispatch') },
              { ...cancel, label: 'Cancel order' },
            ],
          };
        case 'DISPATCHED':
          return {
            tone: 'info',
            icon: Truck,
            title: `In transit with ${shipment.courier}`,
            text: 'Mark the order as delivered once the buyer has received the goods.',
            actions: [{ label: 'Mark as delivered', icon: PackageCheck, variant: 'primary', onClick: deliverOrder }, message],
          };
        case 'DELIVERED':
          return {
            tone: 'success',
            icon: PackageCheck,
            title: 'Delivered, waiting for the buyer review',
            text: 'The order closes once the buyer rates the seller and the fabric.',
            actions: [message],
          };
        default:
          return {
            tone: 'success',
            icon: CheckCircle2,
            title: 'Order completed',
            text: review ? `The buyer rated this order ${review.rating} out of 5.` : 'The buyer has reviewed this order.',
            actions: [reviews],
          };
      }
    }

    switch (status) {
      case 'PENDING':
        return {
          tone: 'warning',
          icon: Clock,
          title: 'Waiting for the seller to confirm',
          text: `${details.seller} typically replies ${sellerProfile.responseTime.toLowerCase()}. Stock is reserved once they confirm.`,
          actions: [message, cancel],
        };
      case 'CONFIRMED':
        return {
          tone: 'info',
          icon: CheckCircle2,
          title: 'Order confirmed and stock reserved',
          text: 'The seller is preparing your goods for dispatch. You will see courier details here once they ship.',
          actions: [message, { ...cancel, label: 'Cancel order' }],
        };
      case 'DISPATCHED':
        return {
          tone: 'info',
          icon: Truck,
          title: 'Your order is on its way',
          text: `Shipped with ${shipment.courier}, tracking number ${shipment.trackingNo}.`,
          actions: [{ label: 'Confirm receipt', icon: PackageCheck, variant: 'primary', onClick: deliverOrder }, message],
        };
      case 'DELIVERED':
        return {
          tone: 'success',
          icon: Star,
          title: 'Delivered. How was it?',
          text: 'Rate the fabric and the seller to close this order and help other buyers.',
          actions: [{ label: 'Leave a review', icon: Star, variant: 'primary', onClick: () => setModal('review') }, message],
        };
      default:
        return {
          tone: 'success',
          icon: CheckCircle2,
          title: 'Thanks for your review',
          text: 'This order is complete. You can reorder from this seller any time.',
          actions: [reviews],
        };
    }
  };

  const panel = getPanel();
  const tone = PANEL_TONES[panel.tone];
  const PanelIcon = panel.icon;

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-sm text-slate-500">
        <Link to="/orders" className="transition hover:text-slate-900">
          Orders
        </Link>
        <ChevronRight size={16} className="text-slate-400" />
        <span className="font-medium text-slate-700">{order.id}</span>
      </nav>

      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold text-slate-900">Order {order.id}</h1>
            <Badge status={status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {formatNumber(order.qty)} {order.unit} of {order.listing}, placed {formatDate(order.date)} by {order.buyer}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">View as</span>
            <div role="group" aria-label="View order as" className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {ROLES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={role === item.key}
                  onClick={() => setRole(item.key)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    role === item.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <Button variant="secondary" icon={FileText} onClick={() => showToast(`Invoice for ${order.id} is being prepared.`, 'info')}>
            Invoice
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section aria-label="Next step" className={`rounded-xl border p-6 ${tone.wrap}`}>
            <div className="flex items-start gap-4">
              <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white ${tone.icon}`}>
                <PanelIcon size={24} />
              </span>
              <div className="min-w-0">
                <p className={`text-lg font-semibold ${tone.title}`}>{panel.title}</p>
                <p className={`mt-1 text-sm ${tone.text}`}>{panel.text}</p>
              </div>
            </div>
            {panel.actions.length > 0 && (
              <div className="mt-5 flex flex-col gap-3 sm:ml-14 sm:flex-row">
                {panel.actions.map((action) => (
                  <Button key={action.label} variant={action.variant} icon={action.icon} onClick={action.onClick}>
                    {action.label}
                  </Button>
                ))}
              </div>
            )}
          </section>

          <section aria-label="Order timeline" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Order timeline</h2>
            <p className="mt-1 text-sm text-slate-500">Delivery is tracked manually. The seller updates each step.</p>
            <div className="mt-6">
              <OrderTimeline events={events} status={status} />
            </div>
          </section>

          <OrderSummary order={order} listing={listing} unitPrice={unitPrice} />

          {review && (
            <section aria-label="Buyer review" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">Buyer review</h2>
              <div className="mt-3 flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={16}
                    className={n <= review.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'}
                  />
                ))}
              </div>
              <p className="mt-3 text-sm text-slate-700">{review.comment}</p>
              <p className="mt-2 text-xs text-slate-500">{order.buyer}</p>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <DeliveryCard
            buyer={order.buyer}
            contact={details.contact}
            delivery={details.delivery}
            shipment={shipment}
            status={status}
            payment={details.payment}
            deliveredAt={deliveredEvent ? deliveredEvent.time : undefined}
            onCopy={copyTracking}
          />
          <SellerCard
            name={details.seller}
            rating={sellerRating}
            profile={sellerProfile}
            onMessage={() => {
              showToast(`Opening your conversation with ${details.seller}.`, 'info');
              navigate('/messages');
            }}
            onViewReviews={() => navigate(`/reviews?seller=${encodeURIComponent(details.seller)}`)}
          />
        </aside>
      </div>

      {modal === 'dispatch' && (
        <DispatchModal
          orderId={order.id}
          buyer={order.buyer}
          city={details.delivery.city}
          onClose={closeModal}
          onConfirm={dispatchOrder}
        />
      )}
      {modal === 'review' && <ReviewModal seller={details.seller} onClose={closeModal} onSubmit={submitReview} />}
      {modal === 'cancel' && <CancelModal orderId={order.id} role={role} onClose={closeModal} onConfirm={cancelOrder} />}
    </div>
  );
}

OrderView.propTypes = {
  order: PropTypes.shape({
    id: PropTypes.string.isRequired,
    buyer: PropTypes.string.isRequired,
    listing: PropTypes.string.isRequired,
    qty: PropTypes.number.isRequired,
    unit: PropTypes.string.isRequired,
    total: PropTypes.number.isRequired,
    status: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
  }).isRequired,
  details: PropTypes.shape({
    seller: PropTypes.string.isRequired,
    contact: PropTypes.object.isRequired,
    delivery: PropTypes.object.isRequired,
    payment: PropTypes.string.isRequired,
    shipment: PropTypes.object.isRequired,
    events: PropTypes.array.isRequired,
  }).isRequired,
};

export default function OrderTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const order = mockOrders.find((item) => item.id === id);
  const details = orderDetails[id];

  if (!order || !details) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Order tracking</h1>
        <div className="mt-8">
          <EmptyState
            icon={SearchX}
            title="We could not find that order"
            description="The order number may be mistyped, or the order belongs to another account. Check your orders list to find it."
            action={{ label: 'View all orders', icon: ArrowLeft, onClick: () => navigate('/orders') }}
          />
        </div>
      </div>
    );
  }

  return <OrderView key={order.id} order={order} details={details} />;
}