import PropTypes from 'prop-types';
import { BadgeCheck, Clock, ExternalLink, MapPin, Star, Truck } from 'lucide-react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatNumber, formatPKR } from '../../utils/format';

/**
 * Seller, listing and order context shown beside a conversation.
 * @param {{
 *  conversation: { seller: string, role: string },
 *  profile: { initials: string, city: string, memberSince: string, completedOrders: number, onTimeRate: number, responseTime: string },
 *  rating: number,
 *  listing: { id: number, title: string, fabricType: string, grade: string, price: number, qty: number, unit: string, image: string } | null,
 *  order: { id: string, qty: number, unit: string, total: number, status: string } | null,
 *  onViewListing: Function,
 *  onNegotiate: Function,
 *  onViewOrder: Function,
 *  onViewReviews: Function
 * }} props
 */
export default function ContextPanel({ conversation, profile, rating, listing, order, onViewListing, onNegotiate, onViewOrder, onViewReviews }) {
  return (
    <div className="space-y-6">
      <section aria-label="Seller">
        <div className="flex items-center gap-3">
          <Avatar initials={profile.initials} name={conversation.seller} size="lg" />
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold text-slate-900">{conversation.seller}</h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin size={16} className="shrink-0" />
              <span className="truncate">
                {conversation.role}, {profile.city}
              </span>
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge status="APPROVED" label="Verified seller" />
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700">
            <Star size={16} className="fill-amber-500 text-amber-500" />
            {rating.toFixed(1)}
          </span>
        </div>
        <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between gap-4 text-sm">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <Truck size={16} />
              Orders completed
            </dt>
            <dd className="font-semibold tabular-nums text-slate-900">{formatNumber(profile.completedOrders)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 text-sm">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <BadgeCheck size={16} />
              On-time delivery
            </dt>
            <dd className="font-semibold tabular-nums text-slate-900">{profile.onTimeRate}%</dd>
          </div>
          <div className="flex items-center justify-between gap-4 text-sm">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <Clock size={16} />
              Replies
            </dt>
            <dd className="font-semibold text-slate-900">{profile.responseTime}</dd>
          </div>
        </dl>
      </section>

      {listing && (
        <section aria-label="Listing discussed" className="rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Listing discussed</p>
          <div className="mt-3 h-20 rounded-lg border border-slate-200" style={{ background: listing.image }} />
          <p className="mt-3 text-sm font-semibold text-slate-900">{listing.title}</p>
          <p className="mt-0.5 text-sm text-slate-500">
            {listing.fabricType}, Grade {listing.grade}
          </p>
          <p className="mt-2 text-sm tabular-nums text-slate-700">
            <span className="font-semibold">{formatPKR(listing.price)}</span> per meter, {formatNumber(listing.qty)} {listing.unit}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="secondary" size="sm" icon={ExternalLink} onClick={onViewListing}>
              Listing
            </Button>
            <Button variant="ai" size="sm" onClick={onNegotiate}>
              Negotiate
            </Button>
          </div>
        </section>
      )}

      {order && (
        <section aria-label="Related order" className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Related order</p>
            <Badge status={order.status} />
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-900">{order.id}</p>
          <p className="mt-0.5 text-sm tabular-nums text-slate-500">
            {formatNumber(order.qty)} {order.unit}, {formatPKR(order.total)}
          </p>
          <Button variant="secondary" size="sm" fullWidth className="mt-4" onClick={onViewOrder}>
            Track order
          </Button>
        </section>
      )}

      <Button variant="secondary" fullWidth icon={Star} onClick={onViewReviews}>
        Read seller reviews
      </Button>
    </div>
  );
}

ContextPanel.propTypes = {
  conversation: PropTypes.shape({
    seller: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
  }).isRequired,
  profile: PropTypes.shape({
    initials: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    completedOrders: PropTypes.number.isRequired,
    onTimeRate: PropTypes.number.isRequired,
    responseTime: PropTypes.string.isRequired,
  }).isRequired,
  rating: PropTypes.number.isRequired,
  listing: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    fabricType: PropTypes.string.isRequired,
    grade: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    qty: PropTypes.number.isRequired,
    unit: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
  }),
  order: PropTypes.shape({
    id: PropTypes.string.isRequired,
    qty: PropTypes.number.isRequired,
    unit: PropTypes.string.isRequired,
    total: PropTypes.number.isRequired,
    status: PropTypes.string.isRequired,
  }),
  onViewListing: PropTypes.func.isRequired,
  onNegotiate: PropTypes.func.isRequired,
  onViewOrder: PropTypes.func.isRequired,
  onViewReviews: PropTypes.func.isRequired,
};