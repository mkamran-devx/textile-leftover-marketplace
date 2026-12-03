import PropTypes from 'prop-types';

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-20 w-20 text-2xl',
};

const TONES = {
  indigo: 'bg-indigo-100 text-indigo-700',
  slate: 'bg-slate-100 text-slate-700',
  solid: 'bg-indigo-600 text-white',
};

const DOT_SIZES = {
  xs: 'h-1.5 w-1.5',
  sm: 'h-2 w-2',
  md: 'h-2.5 w-2.5',
  lg: 'h-3 w-3',
  xl: 'h-3.5 w-3.5',
};

/**
 * Initials avatar with optional online indicator.
 * @param {{ initials?: string, name?: string, size?: 'xs'|'sm'|'md'|'lg'|'xl', tone?: 'indigo'|'slate'|'solid', online?: boolean, className?: string }} props
 * If `initials` is omitted they are derived from `name`.
 */
export default function Avatar({ initials, name = '', size = 'md', tone = 'indigo', online, className = '' }) {
  const derived =
    initials ||
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() ||
    '?';

  return (
    <span className={`relative inline-flex shrink-0 ${className}`}>
      <span
        className={`${SIZES[size]} ${TONES[tone]} inline-flex items-center justify-center rounded-full font-semibold select-none`}
        aria-label={name || derived}
      >
        {derived}
      </span>
      {typeof online === 'boolean' && (
        <span
          className={`absolute bottom-0 right-0 ${DOT_SIZES[size]} rounded-full ring-2 ring-white ${
            online ? 'bg-emerald-500' : 'bg-slate-300'
          }`}
        />
      )}
    </span>
  );
}

Avatar.propTypes = {
  initials: PropTypes.string,
  name: PropTypes.string,
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  tone: PropTypes.oneOf(['indigo', 'slate', 'solid']),
  online: PropTypes.bool,
  className: PropTypes.string,
};