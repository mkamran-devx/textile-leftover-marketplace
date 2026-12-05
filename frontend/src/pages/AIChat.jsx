import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Bot,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  MessageSquare,
  RotateCcw,
  SearchX,
  ShoppingCart,
  XCircle,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import DealSummary from '../components/negotiation/DealSummary';
import MarketInsight from '../components/negotiation/MarketInsight';
import MessageBubble, { TypingIndicator } from '../components/negotiation/MessageBubble';
import OfferComposer from '../components/negotiation/OfferComposer';
import PriceChart from '../components/negotiation/PriceChart';
import { mockListings } from '../data/mockData';
import { sellerProfiles } from '../data/listingDetails';
import { formatNumber, formatPKR } from '../utils/format';
import { MAX_ROUNDS, suggestedOffer } from '../utils/negotiation';
import { sellerResponse } from '../utils/aiNegotiator';
import { requestAiReply } from '../services/aiNegotiation';
import { pushSellerNotification } from '../utils/outbox';
import { useAuth } from '../context/AuthContext';
import { validateQty } from '../utils/order';

const DEFAULT_LISTING_ID = '2';
const SELLER_REPLY_DELAY = 1600;

const OTHER_NEGOTIATIONS = [
  { listingId: 3, status: 'PENDING', label: 'Waiting for seller', price: 235 },
  { listingId: 4, status: 'CONFIRMED', label: 'Counter received', price: 70 },
];

function reducer(state, action) {
  switch (action.type) {
    case 'OFFER_SENT':
      return { ...state, messages: [...state.messages, action.message], round: state.round + 1, thinking: true };
    case 'APPEND':
      return {
        ...state,
        messages: [...state.messages, ...action.messages],
        status: action.status || state.status,
        thinking: false,
      };
    default:
      return state;
  }
}

function createInitialState(listing, qty) {
  const now = Date.now();
  const offer = Math.round(listing.price * 0.85);
  const reply = sellerResponse({ offer, listPrice: listing.price, round: 1 });
  const low = Math.round(listing.price * 0.93);
  const high = Math.round(listing.price * 0.98);

  return {
    status: 'OPEN',
    thinking: false,
    round: 1,
    messages: [
      { id: 1, kind: 'system', text: `Negotiation started for ${listing.title}`, time: now - 16 * 60000 },
      {
        id: 2,
        kind: 'ai',
        text: `Comparable ${listing.fabricType.toLowerCase()} lots have settled between ${formatPKR(low)} and ${formatPKR(high)} per meter this month. Your opening offer of ${formatPKR(offer)} is a reasonable starting point.`,
        time: now - 15 * 60000,
      },
      { id: 3, kind: 'offer', from: 'buyer', price: offer, qty, time: now - 14 * 60000 },
      {
        id: 4,
        kind: 'counter',
        from: 'seller',
        price: reply.price,
        qty,
        note: reply.note,
        final: Boolean(reply.final),
        time: now - 12 * 60000,
      },
    ],
  };
}

/**
 * Panel that replaces the composer once the negotiation has an outcome or needs a decision.
 * @param {{ tone: 'success'|'neutral'|'info', icon: React.ElementType, title: string, text: string, children: React.ReactNode }} props
 */
function OutcomePanel({ tone, icon: Icon, title, text, children }) {
  const tones = {
    success: { wrap: 'bg-emerald-50', icon: 'text-emerald-600', title: 'text-emerald-900', text: 'text-emerald-800' },
    neutral: { wrap: 'bg-white', icon: 'text-rose-600', title: 'text-slate-900', text: 'text-slate-500' },
    info: { wrap: 'bg-blue-50', icon: 'text-blue-600', title: 'text-blue-900', text: 'text-blue-800' },
  };
  const t = tones[tone];
  return (
    <div className={`border-t border-slate-200 p-6 ${t.wrap}`}>
      <div className="flex items-start gap-3">
        <Icon size={24} className={`shrink-0 ${t.icon}`} />
        <div className="min-w-0">
          <p className={`text-sm font-semibold ${t.title}`}>{title}</p>
          <p className={`mt-1 text-sm ${t.text}`}>{text}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:ml-9 sm:flex-row">{children}</div>
    </div>
  );
}

OutcomePanel.propTypes = {
  tone: PropTypes.oneOf(['success', 'neutral', 'info']).isRequired,
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

/**
 * Live negotiation for one listing.
 * @param {{ listing: object, qty: number, onRestart: Function }} props
 */
function NegotiationView({ listing, qty, onRestart }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { currentUser } = useAuth();
  const buyerName = currentUser ? currentUser.name : 'A buyer';
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  const seller = sellerProfiles[listing.seller];

  const [state, dispatch] = useReducer(reducer, null, () => createInitialState(listing, qty));
  const [dialog, setDialog] = useState(null);
  const idRef = useRef(100);
  const timerRef = useRef(null);
  const threadRef = useRef(null);

  const { messages, status, thinking, round } = state;
  const nextId = () => {
    idRef.current += 1;
    return idRef.current;
  };

  useEffect(() => () => clearTimeout(timerRef.current), []);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages.length, thinking]);

  const closeDialog = useCallback(() => setDialog(null), []);

  const offers = messages.filter((m) => m.kind === 'offer');
  const counters = messages.filter((m) => m.kind === 'counter');
  const latestOffer = offers[offers.length - 1];
  const latestCounter = counters[counters.length - 1];
  const agreed = messages.find((m) => m.kind === 'accepted');
  const awaitingBuyer = status === 'OPEN' && !thinking && latestCounter.id > latestOffer.id;
  const current = agreed || (awaitingBuyer ? latestCounter : latestOffer);
  const suggested = suggestedOffer(listing.price, latestOffer.price, latestCounter.price);

  let badge = { status: 'PENDING', label: 'In progress' };
  if (status === 'ACCEPTED') badge = { status: 'APPROVED', label: 'Deal agreed' };
  else if (status === 'REJECTED') badge = { status: 'REJECTED', label: 'Declined' };
  else if (thinking) badge = { status: 'PENDING', label: 'Seller responding' };
  else if (awaitingBuyer) badge = { status: 'CONFIRMED', label: 'Counter received' };

 const handleSend = async ({ price, qty: offerQty }) => {
  const nextRound = round + 1;
  dispatch({
    type: 'OFFER_SENT',
    message: { id: nextId(), kind: 'offer', from: 'buyer', price, qty: offerQty, time: Date.now() },
  });
  showToast(`Offer of ${formatPKR(price)} per meter sent to ${listing.seller}.`, 'info');

  const reply = await requestAiReply({ listing, offer: price, qty: offerQty, round: nextRound });
  if (!mountedRef.current) return;
  console.info('[ai-negotiation] reply source:', reply.source);

  if (reply.type === 'accepted') {
    if (reply.order) {
      pushSellerNotification({
        type: 'ORDER',
        title: `New order ${reply.order.id} from AI negotiation`,
        text: `${buyerName} agreed ${formatPKR(reply.price)} per meter for ${formatNumber(offerQty)} meters of ${listing.title}, ${formatPKR(
          reply.price * offerQty
        )} in total.`,
        link: '/orders',
        linkLabel: 'View orders',
      });
    }
    dispatch({
      type: 'APPEND',
      status: 'ACCEPTED',
      messages: [
        { id: nextId(), kind: 'accepted', from: 'seller', price: reply.price, qty: offerQty, note: reply.note, time: Date.now() },
        {
          id: nextId(),
          kind: 'system',
          text: `Deal agreed at ${formatPKR(reply.price)} per meter. Order created and the seller has been notified.`,
          time: Date.now(),
        },
      ],
    });
    showToast(`${listing.seller} accepted ${formatPKR(reply.price)} per meter. Order created.`, 'success');
  } else {
    dispatch({
      type: 'APPEND',
      messages: [
        {
          id: nextId(),
          kind: 'counter',
          from: 'seller',
          price: reply.price,
          qty: offerQty,
          note: reply.note,
          final: reply.final,
          time: Date.now(),
        },
      ],
    });
    showToast(`${listing.seller} sent a counter-offer of ${formatPKR(reply.price)} per meter.`, 'info');
  }
};

  const acceptCounter = () => {
    dispatch({
      type: 'APPEND',
      status: 'ACCEPTED',
      messages: [
        { id: nextId(), kind: 'accepted', from: 'buyer', price: latestCounter.price, qty: latestCounter.qty, time: Date.now() },
        {
          id: nextId(),
          kind: 'system',
          text: `Deal agreed at ${formatPKR(latestCounter.price)} per meter. Place your order to reserve the stock.`,
          time: Date.now(),
        },
      ],
    });
    setDialog(null);
    showToast(`Deal agreed at ${formatPKR(latestCounter.price)} per meter.`, 'success');
  };

  const rejectCounter = () => {
    dispatch({
      type: 'APPEND',
      status: 'REJECTED',
      messages: [
        { id: nextId(), kind: 'rejected', from: 'buyer', time: Date.now() },
        { id: nextId(), kind: 'system', text: 'Negotiation closed.', time: Date.now() },
      ],
    });
    setDialog(null);
    showToast('You declined the offer and closed the negotiation.', 'error');
  };

  const placeOrder = () => {
    showToast(
      `Order placed: ${formatNumber(agreed.qty)} meters of ${listing.title} for ${formatPKR(agreed.price * agreed.qty)}.`,
      'success'
    );
    navigate('/orders');
  };

  const others = OTHER_NEGOTIATIONS.filter((item) => item.listingId !== listing.id)
    .map((item) => ({ ...item, listing: mockListings.find((l) => l.id === item.listingId) }))
    .filter((item) => item.listing);

  const dialogTotal = latestCounter.price * latestCounter.qty;
  const dialogSaving = (listing.price - latestCounter.price) * latestCounter.qty;

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-sm text-slate-500">
        <Link to="/marketplace" className="transition hover:text-slate-900">
          Marketplace
        </Link>
        <ChevronRight size={16} className="text-slate-400" />
        <Link to={`/listings/${listing.id}`} className="max-w-[10rem] truncate transition hover:text-slate-900 sm:max-w-none">
          {listing.title}
        </Link>
        <ChevronRight size={16} className="text-slate-400" />
        <span className="font-medium text-slate-700">AI negotiation</span>
      </nav>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">AI negotiation</h1>
          <p className="mt-1 text-sm text-slate-500">
            Agree on a price with {listing.seller} through offers and counter-offers.
          </p>
        </div>
        <Button variant="secondary" icon={ExternalLink} onClick={() => navigate(`/listings/${listing.id}`)}>
          View listing
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-label="Negotiation thread"
          className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2"
        >
          <div className="flex items-center gap-4 border-b border-slate-200 p-4 sm:px-6">
            <span className="h-12 w-12 shrink-0 rounded-lg border border-slate-200" style={{ background: listing.image }} />
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-lg font-semibold text-slate-900">{listing.title}</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
                <BadgeCheck size={16} className="shrink-0 text-emerald-600" />
                <span className="truncate">{listing.seller}</span>
                <span className="text-slate-300">|</span>
                <span className="shrink-0 tabular-nums">{formatPKR(listing.price)} / m listed</span>
              </p>
            </div>
            <Badge status={badge.status} label={badge.label} className="shrink-0" />
          </div>

          <div ref={threadRef} className="h-[30rem] space-y-4 overflow-y-auto bg-slate-50 p-4 sm:p-6">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                listing={listing}
                sellerInitials={seller.initials}
                actionable={awaitingBuyer && message.id === latestCounter.id}
                onAccept={() => setDialog('accept')}
                onReject={() => setDialog('reject')}
              />
            ))}
            {thinking && <TypingIndicator seller={listing.seller} initials={seller.initials} />}
          </div>

          {status === 'ACCEPTED' && (
            <OutcomePanel
              tone="success"
              icon={CheckCircle2}
              title="Deal agreed"
              text={`${formatPKR(agreed.price)} per meter for ${formatNumber(agreed.qty)} meters, ${formatPKR(
                agreed.price * agreed.qty
              )} in total. Place the order to reserve this stock.`}
            >
              <Button icon={ShoppingCart} onClick={placeOrder}>
                Place order at agreed price
              </Button>
              <Button variant="secondary" icon={MessageSquare} onClick={() => navigate('/messages')}>
                Message seller
              </Button>
            </OutcomePanel>
          )}

          {status === 'REJECTED' && (
            <OutcomePanel
              tone="neutral"
              icon={XCircle}
              title="Negotiation closed"
              text="You declined the seller's offer. Start again with a fresh offer, or buy at the listed price."
            >
              <Button icon={RotateCcw} onClick={onRestart}>
                Start a new negotiation
              </Button>
              <Button variant="secondary" onClick={() => navigate(`/listings/${listing.id}`)}>
                Buy at listed price
              </Button>
            </OutcomePanel>
          )}

          {status === 'OPEN' && awaitingBuyer && latestCounter.final && (
            <OutcomePanel
              tone="info"
              icon={Bot}
              title="The seller has made a final offer"
              text={`${formatPKR(latestCounter.price)} per meter is the last price on the table. Accept it or decline to end the negotiation.`}
            >
              <Button icon={CheckCircle2} onClick={() => setDialog('accept')}>
                Accept final offer
              </Button>
              <Button variant="secondary" icon={XCircle} onClick={() => setDialog('reject')}>
                Decline
              </Button>
            </OutcomePanel>
          )}

          {status === 'OPEN' && !(awaitingBuyer && latestCounter.final) && (
            <OfferComposer
              listing={listing}
              qtyDefault={latestOffer.qty}
              lastOffer={latestOffer.price}
              lastCounter={latestCounter.price}
              suggested={suggested}
              waiting={thinking}
              onSend={handleSend}
            />
          )}
        </section>

        <aside className="space-y-6">
          <DealSummary
            listing={listing}
            current={current}
            latestOffer={latestOffer}
            latestCounter={latestCounter}
            awaitingBuyer={awaitingBuyer}
            thinking={thinking}
            agreed={Boolean(agreed)}
            round={round}
          />
          <PriceChart messages={messages} listPrice={listing.price} />
          <MarketInsight listing={listing} offer={latestOffer.price} />

          {others.length > 0 && (
            <section aria-label="Other negotiations" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Your other negotiations</h2>
              <ul className="mt-4 divide-y divide-slate-100">
                {others.map((item) => (
                  <li key={item.listingId}>
                    <Link
                      to={`/negotiations?listing=${item.listingId}`}
                      className="group flex items-center gap-3 py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                      <span className="h-10 w-10 shrink-0 rounded-lg border border-slate-200" style={{ background: item.listing.image }} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-slate-900">{item.listing.title}</span>
                        <span className="block text-xs tabular-nums text-slate-500">{formatPKR(item.price)} / m offered</span>
                      </span>
                      <Badge status={item.status} label={item.label} className="shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      {dialog === 'accept' && (
        <Modal
          title="Accept this counter-offer?"
          description="Accepting agrees the price. You can place the order straight away."
          onClose={closeDialog}
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={closeDialog}>
                Keep negotiating
              </Button>
              <Button icon={CheckCircle2} onClick={acceptCounter}>
                Accept offer
              </Button>
            </>
          }
        >
          <dl className="space-y-3">
            <div className="flex justify-between gap-4 text-sm">
              <dt className="text-slate-500">Price</dt>
              <dd className="font-semibold tabular-nums text-slate-900">{formatPKR(latestCounter.price)} / m</dd>
            </div>
            <div className="flex justify-between gap-4 text-sm">
              <dt className="text-slate-500">Quantity</dt>
              <dd className="font-semibold tabular-nums text-slate-900">
                {formatNumber(latestCounter.qty)} {listing.unit}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-100 pt-3">
              <dt className="text-sm font-semibold text-slate-900">Total</dt>
              <dd className="text-lg font-bold tabular-nums text-slate-900">{formatPKR(dialogTotal)}</dd>
            </div>
          </dl>
          {dialogSaving > 0 && (
            <p className="mt-3 text-sm font-semibold tabular-nums text-emerald-600">
              You save {formatPKR(dialogSaving)} against the listed price.
            </p>
          )}
        </Modal>
      )}

      {dialog === 'reject' && (
        <Modal
          title="Decline this offer?"
          description="This closes the negotiation. You can start a new one afterwards."
          onClose={closeDialog}
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={closeDialog}>
                Keep negotiating
              </Button>
              <Button variant="danger" icon={XCircle} onClick={rejectCounter}>
                Decline offer
              </Button>
            </>
          }
        >
          <p className="text-sm text-slate-700">
            {listing.seller} offered {formatPKR(latestCounter.price)} per meter for {formatNumber(latestCounter.qty)}{' '}
            {listing.unit}.
            {round < MAX_ROUNDS && !latestCounter.final
              ? ' You still have rounds left, so you may prefer to send a new offer instead.'
              : ''}
          </p>
        </Modal>
      )}
    </div>
  );
}

NegotiationView.propTypes = {
  listing: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    fabricType: PropTypes.string.isRequired,
    qty: PropTypes.number.isRequired,
    unit: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    seller: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
  }).isRequired,
  qty: PropTypes.number.isRequired,
  onRestart: PropTypes.func.isRequired,
};

export default function AIChat() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [runId, setRunId] = useState(0);

  const listingId = params.get('listing') || DEFAULT_LISTING_ID;
  const listing = mockListings.find((item) => String(item.id) === listingId);

  if (!listing) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-slate-900">AI negotiation</h1>
        <div className="mt-8">
          <EmptyState
            icon={SearchX}
            title="We could not find that listing"
            description="It may have sold out or been removed. Pick a listing from the marketplace to start a negotiation."
            action={{ label: 'Back to marketplace', icon: ArrowLeft, onClick: () => navigate('/marketplace') }}
          />
        </div>
      </div>
    );
  }

  const qtyParam = params.get('qty');
  const qty = qtyParam && !validateQty(qtyParam, listing.qty) ? Number(qtyParam) : Math.min(200, listing.qty);

  return (
    <NegotiationView
      key={`${listing.id}-${qty}-${runId}`}
      listing={listing}
      qty={qty}
      onRestart={() => setRunId((id) => id + 1)}
    />
  );
}