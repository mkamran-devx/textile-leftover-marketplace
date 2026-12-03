import PropTypes from 'prop-types';
import { Loader2, Sparkles } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 rounded-lg',
  secondary:
    'bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold px-4 py-2.5 rounded-lg',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white font-semibold px-4 py-2.5 rounded-lg',
  ghost: 'text-slate-600 hover:bg-slate-100 font-medium px-3 py-2 rounded-lg',
  ai: 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-semibold px-4 py-2.5 rounded-lg',
};

const SMALL = {
  primary: 'px-3 py-1.5 text-sm',
  secondary: 'px-3 py-1.5 text-sm',
  danger: 'px-3 py-1.5 text-sm',
  ghost: 'px-2.5 py-1.5 text-sm',
  ai: 'px-3 py-1.5 text-sm',
};

/**
 * Button with variants, loading and icon support.
 * @param {{
 *  variant?: 'primary'|'secondary'|'danger'|'ghost'|'ai',
 *  size?: 'md'|'sm',
 *  icon?: React.ElementType,
 *  iconPosition?: 'left'|'right',
 *  loading?: boolean,
 *  fullWidth?: boolean,
 *  type?: 'button'|'submit'|'reset',
 *  form?: string,
 *  disabled?: boolean,
 *  onClick?: Function,
 *  className?: string,
 *  children: React.ReactNode
 * }} props
 * The `ai` variant is reserved for the AI Negotiate action and shows a sparkle icon by default.
 * `form` associates a submit button with a form by id, for buttons rendered outside the form (modal footers).
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  loading = false,
  fullWidth = false,
  type = 'button',
  form,
  disabled = false,
  onClick,
  className = '',
  children,
}) {
  const Icon = icon || (variant === 'ai' ? Sparkles : null);
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      form={form}
      onClick={onClick}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant]
      } ${size === 'sm' ? SMALL[variant] : ''} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {!loading && Icon && iconPosition === 'left' && <Icon size={16} />}
      {children}
      {!loading && Icon && iconPosition === 'right' && <Icon size={16} />}
    </button>
  );
}

Button.propTypes = {
  variant: PropTypes.oneOf(['primary', 'secondary', 'danger', 'ghost', 'ai']),
  size: PropTypes.oneOf(['md', 'sm']),
  icon: PropTypes.elementType,
  iconPosition: PropTypes.oneOf(['left', 'right']),
  loading: PropTypes.bool,
  fullWidth: PropTypes.bool,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  form: PropTypes.string,
  disabled: PropTypes.bool,
  onClick: PropTypes.func,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
};