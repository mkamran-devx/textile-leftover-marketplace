import PropTypes from 'prop-types';
import { Clock, MapPin, MessageSquare, Star, Truck } from 'lucide-react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate, formatNumber } from '../../utils/format';

/**
 * Seller summary card for the listing detail page.
 * @param {{
 *  name: string,
 *  rating: number,
 *  profile: {
 *    initials: string, city: string, memberSince: string, completedOrders: number,
 *    onTimeRate: number, responseTime: string,
 *    latestReview: { buyer: string, rating: number, text: string, date: string }
 *  },
 *  onMessage: Function,
 *  onViewReviews: Function
 * }} props
 */
export default function SellerCard({ name, rating, profile, onMessage, onViewReviews }) {
  const stats = [
    { icon: Truck, label: 'Orders completed', value: formatNumber(profile.completedOrders) },
    { icon: Clock, label: 'On-time delivery', value: `${profile.onTimeRate}%` },
  ];

  return (
    <section aria-label="Seller" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <Avatar initials={profile.initials} name={name} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold text-slate-900">{name}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin size={16} />
            {profile.city}, member since {profile.memberSince}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge status="APPROVED" label="Verified seller" />
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700">
              <Star size={16} className="fill-amber-500 text-amber-500" />
              {rating.toFixed(1)}
            </span>
          </div>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label}>
            <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
              <Icon size={16} />
              {label}
            </dt>
            <dd className="mt-1 text-xl font-bold tabular-nums text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-slate-500">
        Typically replies <span className="font-semibold text-slate-700">{profile.responseTime.toLowerCase()}</span>.
      </p>

      <figure className="mt-5 rounded-lg bg-slate-50 p-4">
        <div className="flex items-center gap-1" aria-label={`${profile.latestReview.rating} out of 5 stars`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              size={16}
              className={n <= profile.latestReview.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'}
            />
          ))}
        </div>
        <blockquote className="mt-2 text-sm text-slate-700">{profile.latestReview.text}</blockquote>
        <figcaption className="mt-2 text-xs text-slate-500">
          {profile.latestReview.buyer}, {formatDate(profile.latestReview.date)}
        </figcaption>
      </figure>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Button variant="secondary" icon={MessageSquare} onClick={onMessage}>
          Message
        </Button>
        <Button variant="secondary" icon={Star} onClick={onViewReviews}>
          Reviews
        </Button>
      </div>
    </section>
  );
}

SellerCard.propTypes = {
  name: PropTypes.string.isRequired,
  rating: PropTypes.number.isRequired,
  profile: PropTypes.shape({
    initials: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    memberSince: PropTypes.string.isRequired,
    completedOrders: PropTypes.number.isRequired,
    onTimeRate: PropTypes.number.isRequired,
    responseTime: PropTypes.string.isRequired,
    latestReview: PropTypes.shape({
      buyer: PropTypes.string.isRequired,
      rating: PropTypes.number.isRequired,
      text: PropTypes.string.isRequired,
      date: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
  onMessage: PropTypes.func.isRequired,
  onViewReviews: PropTypes.func.isRequired,
};