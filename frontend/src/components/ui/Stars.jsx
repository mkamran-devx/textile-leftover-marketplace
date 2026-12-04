import PropTypes from 'prop-types';
import { Star, StarHalf } from 'lucide-react';

/**
 * Read-only star rating. Values are rounded to the nearest half star.
 * @param {{ value: number, size?: number, className?: string }} props
 */
export default function Stars({ value, size = 16, className = '' }) {
  const rounded = Math.round(value * 2) / 2;

  return (
    <span role="img" aria-label={`${value.toFixed(1)} out of 5 stars`} className={`inline-flex items-center gap-0.5 ${className}`}>
      {[1, 2, 3, 4, 5].map((n) => {
        if (rounded >= n) {
          return <Star key={n} size={size} className="fill-amber-500 text-amber-500" />;
        }
        if (rounded === n - 0.5) {
          return (
            <span key={n} className="relative inline-flex">
              <Star size={size} className="text-slate-300" />
              <StarHalf size={size} className="absolute inset-0 fill-amber-500 text-amber-500" />
            </span>
          );
        }
        return <Star key={n} size={size} className="text-slate-300" />;
      })}
    </span>
  );
}

Stars.propTypes = {
  value: PropTypes.number.isRequired,
  size: PropTypes.number,
  className: PropTypes.string,
};