import PropTypes from 'prop-types';
import { Layers } from 'lucide-react';

const SIZES = {
  sm: { box: 'h-8 w-8', icon: 16, text: 'text-base' },
  md: { box: 'h-9 w-9', icon: 20, text: 'text-lg' },
  lg: { box: 'h-11 w-11', icon: 24, text: 'text-2xl' },
};

/**
 * TextileLink brand mark.
 * @param {{ size?: 'sm'|'md'|'lg', variant?: 'default'|'light', showText?: boolean, className?: string }} props
 * Use variant="light" on dark or indigo backgrounds.
 */
export default function Logo({ size = 'md', variant = 'default', showText = true, className = '' }) {
  const s = SIZES[size];
  const isLight = variant === 'light';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`${s.box} inline-flex items-center justify-center rounded-lg shadow-sm ${
          isLight ? 'bg-white text-indigo-600' : 'bg-indigo-600 text-white'
        }`}
      >
        <Layers size={s.icon} strokeWidth={2.25} />
      </span>
      {showText && (
        <span
          className={`${s.text} font-bold tracking-tight ${
            isLight ? 'text-white' : 'text-slate-900'
          }`}
        >
          Textile<span className={isLight ? 'text-indigo-200' : 'text-indigo-600'}>Link</span>
        </span>
      )}
    </div>
  );
}

Logo.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  variant: PropTypes.oneOf(['default', 'light']),
  showText: PropTypes.bool,
  className: PropTypes.string,
};