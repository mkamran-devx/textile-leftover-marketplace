import { useCallback, useMemo, useReducer, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, MessageSquare, Reply, Search, SearchX, Share2, Star, ThumbsUp, X } from 'lucide-react';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import StatCard from '../components/ui/StatCard';
import { useToast } from '../components/ui/Toast';
import RatingSummary from '../components/reviews/RatingSummary';
import ReportModal from '../components/reviews/ReportModal';
import ReviewCard from '../components/reviews/ReviewCard';
import { mockUsers } from '../data/mockData';
import { sellerProfiles } from '../data/listingDetails';
import { REVIEWS } from '../data/reviewsData';
import { PAGE_SIZE, SORT_OPTIONS, formatAverage, reviewsReducer, sortReviews, summarize } from '../utils/reviews';
import { todayISO } from '../utils/verification';

const OWN_SELLER = mockUsers.seller.name;
const SELLER_NAMES = Object.keys(sellerProfiles);
const DEFAULT_FILTERS = { rating: 0, query: '', sort: 'newest', unanswered: false };

/**
 * Review list for one seller, with filters, sorting and (for the signed-in seller) replies.
 * Give it a `key` of the seller name so filters reset when the seller changes.
 * @param {{
 *  sellerName: string,
 *  isOwn: boolean,
 *  reviews: Array<object>,
 *  helped: string[],
 *  onSellerChange: (name: string) => void,
 *  onToggleHelpful: (review: object) => void,
 *  onReply: Function,
 *  onDeleteReply: Function
 * }} props
 */
function ReviewsView({ sellerName, isOwn, reviews, helped, onSellerChange, onToggleHelpful, onReply, onDeleteReply }) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [reportTarget, setReportTarget] = useState(null);

  const summary = useMemo(() => summarize(reviews), [reviews]);

  const filtered = useMemo(() => {
    const term = filters.query.trim().toLowerCase();
    const matches = reviews.filter((review) => {
      if (filters.rating && review.rating !== filters.rating) return false;
      if (filters.unanswered && review.reply) return false;
      if (term && !`${review.buyer} ${review.comment} ${review.listing}`.toLowerCase().includes(term)) return false;
      return true;
    });
    return sortReviews(matches, filters.sort);
  }, [reviews, filters]);

  const shown = filtered.slice(0, visible);
  const isFiltered = Boolean(filters.rating) || filters.unanswered || Boolean(filters.query.trim());

  const patch = (change) => {
    setFilters((current) => ({ ...current, ...change }));
    setVisible(PAGE_SIZE);
  };
  const clearFilters = () => patch({ rating: 0, query: '', unanswered: false });
  const closeReport = useCallback(() => setReportTarget(null), []);

  const chips = [
    ...(filters.rating
      ? [{ key: 'rating', label: `${filters.rating} ${filters.rating === 1 ? 'star' : 'stars'}`, remove: () => patch({ rating: 0 }) }]
      : []),
    ...(filters.unanswered ? [{ key: 'unanswered', label: 'Awaiting your reply', remove: () => patch({ unanswered: false }) }] : []),
  ];

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Link to your reviews copied to your clipboard.', 'success');
    } catch {
      showToast('Could not copy the link. Copy it from the address bar instead.', 'error');
    }
  };

  const submitReport = () => {
    const buyer = reportTarget.buyer;
    setReportTarget(null);
    showToast(`Report sent. The admin team will look at the review from ${buyer} within 2 working days.`, 'success');
  };

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{isOwn ? 'Reviews' : `Reviews for ${sellerName}`}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {isOwn
              ? 'See what buyers say about your fabric and reply publicly to build trust.'
              : 'Read what verified buyers say before you order or negotiate.'}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div>
            <label htmlFor="review-seller" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-500">
              Viewing reviews for
            </label>
            <select
              id="review-seller"
              value={sellerName}
              onChange={(e) => onSellerChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-transparent focus:ring-2 focus:ring-indigo-500 sm:w-60"
            >
              {SELLER_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name === OWN_SELLER ? `${name} (your account)` : name}
                </option>
              ))}
            </select>
          </div>
          {isOwn ? (
            <Button variant="secondary" icon={Share2} onClick={share}>
              Share
            </Button>
          ) : (
            <Button
              icon={MessageSquare}
              onClick={() => {
                showToast(`Opening your conversation with ${sellerName}.`, 'info');
                navigate('/messages');
              }}
            >
              Message seller
            </Button>
          )}
        </div>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description={
            isOwn
              ? 'Reviews appear here after a buyer completes an order and rates it. Keep orders moving to collect your first ones.'
              : `${sellerName} has no reviews yet. Reviews appear after a buyer completes an order and rates it.`
          }
          action={
            isOwn
              ? { label: 'View your orders', onClick: () => navigate('/orders') }
              : { label: 'Back to your reviews', onClick: () => onSellerChange(OWN_SELLER) }
          }
          secondaryAction={{ label: 'Browse marketplace', onClick: () => navigate('/marketplace') }}
        />
      ) : (
        <>
          <section aria-label="Review metrics" className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Average rating" value={`${formatAverage(summary.average)} / 5`} icon={Star} />
            <StatCard label="Total reviews" value={summary.count} icon={MessageSquare} />
            <StatCard label="Would recommend" value={`${summary.recommendPct}%`} icon={ThumbsUp} />
            <StatCard label="Reply rate" value={`${summary.replyPct}%`} icon={Reply} />
          </section>

          {isOwn && summary.unanswered > 0 && (
            <section aria-label="Reviews awaiting reply" className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-amber-600">
                    <Clock size={24} />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-amber-900">
                      {summary.unanswered} {summary.unanswered === 1 ? 'review is' : 'reviews are'} waiting for your reply
                    </h2>
                    <p className="mt-1 text-sm text-amber-800">
                      A short public reply shows future buyers that you stand behind your fabric.
                    </p>
                  </div>
                </div>
                <Button className="shrink-0" onClick={() => patch({ unanswered: true, rating: 0, query: '' })}>
                  Show unanswered
                </Button>
              </div>
            </section>
          )}

          <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
            <aside className="lg:sticky lg:top-24">
              <RatingSummary summary={summary} activeRating={filters.rating} onSelectRating={(rating) => patch({ rating })} />
            </aside>

            <section aria-label="Buyer reviews" className="space-y-4 lg:col-span-2">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={filters.query}
                      onChange={(e) => patch({ query: e.target.value })}
                      placeholder="Search by buyer, listing or keyword"
                      aria-label="Search reviews"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-transparent focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="review-sort" className="sr-only">
                      Sort reviews
                    </label>
                    <select
                      id="review-sort"
                      value={filters.sort}
                      onChange={(e) => patch({ sort: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-transparent focus:ring-2 focus:ring-indigo-500 sm:w-48"
                    >
                      {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <p className="mr-2 text-sm text-slate-500">
                    Showing <span className="font-semibold text-slate-900">{shown.length}</span> of {filtered.length}{' '}
                    {filtered.length === 1 ? 'review' : 'reviews'}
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
                  {isOwn && (
                    <label htmlFor="review-unanswered" className="ml-auto flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                      <input
                        id="review-unanswered"
                        type="checkbox"
                        checked={filters.unanswered}
                        onChange={(e) => patch({ unanswered: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                      />
                      Awaiting reply only
                    </label>
                  )}
                </div>
              </div>

              {shown.length > 0 ? (
                <>
                  <ul className="space-y-4">
                    {shown.map((review) => (
                      <li key={review.id}>
                        <ReviewCard
                          review={review}
                          seller={sellerName}
                          canReply={isOwn}
                          helped={helped.includes(review.id)}
                          onToggleHelpful={onToggleHelpful}
                          onReply={onReply}
                          onDeleteReply={onDeleteReply}
                          onReport={setReportTarget}
                        />
                      </li>
                    ))}
                  </ul>
                  {filtered.length > shown.length && (
                    <div className="flex justify-center pt-2">
                      <Button variant="secondary" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
                        Show more reviews ({filtered.length - shown.length} left)
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <EmptyState
                  icon={SearchX}
                  title="No reviews match your filters"
                  description="Try a different keyword or star rating, or clear the filters to see every review."
                  action={{ label: 'Clear filters', onClick: clearFilters }}
                />
              )}
            </section>
          </div>
        </>
      )}

      {reportTarget && <ReportModal review={reportTarget} onClose={closeReport} onSubmit={submitReport} />}
    </div>
  );
}

ReviewsView.propTypes = {
  sellerName: PropTypes.string.isRequired,
  isOwn: PropTypes.bool.isRequired,
  reviews: PropTypes.arrayOf(PropTypes.object).isRequired,
  helped: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSellerChange: PropTypes.func.isRequired,
  onToggleHelpful: PropTypes.func.isRequired,
  onReply: PropTypes.func.isRequired,
  onDeleteReply: PropTypes.func.isRequired,
};

export default function Reviews() {
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const [reviews, dispatch] = useReducer(reviewsReducer, REVIEWS);
  const [helped, setHelped] = useState([]);

  const requested = params.get('seller');
  const sellerName = requested && sellerProfiles[requested] ? requested : OWN_SELLER;
  const sellerReviews = useMemo(() => reviews.filter((review) => review.seller === sellerName), [reviews, sellerName]);

  const changeSeller = (name) => setParams(name === OWN_SELLER ? {} : { seller: name }, { replace: true });

  const toggleHelpful = (review) =>
    setHelped((list) => (list.includes(review.id) ? list.filter((id) => id !== review.id) : [...list, review.id]));

  const reply = (review, text, edited) => {
    dispatch({ type: 'REPLY', id: review.id, text, date: todayISO() });
    showToast(edited ? 'Reply updated.' : `Reply posted to ${review.buyer}.`, 'success');
  };

  const deleteReply = (review) => {
    dispatch({ type: 'DELETE_REPLY', id: review.id });
    showToast('Reply deleted.', 'info');
  };

  return (
    <ReviewsView
      key={sellerName}
      sellerName={sellerName}
      isOwn={sellerName === OWN_SELLER}
      reviews={sellerReviews}
      helped={helped}
      onSellerChange={changeSeller}
      onToggleHelpful={toggleHelpful}
      onReply={reply}
      onDeleteReply={deleteReply}
    />
  );
}