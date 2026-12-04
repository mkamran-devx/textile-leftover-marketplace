import PropTypes from 'prop-types';
import { Inbox } from 'lucide-react';
import Button from './Button';

/**
 * Designed empty/error state with layered icon illustration, copy and CTAs.
 * @param {{
 *  icon?: React.ElementType,
 *  title: string,
 *  description?: string,
 *  action?: { label: string, onClick: Function, icon?: React.ElementType },
 *  secondaryAction?: { label: string, onClick: Function },
 *  bordered?: boolean,
 *  compact?: boolean,
 *  className?: string
 * }} props
 * `compact` shrinks the illustration and padding for use inside cards and grids.
 */
export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  secondaryAction,
  bordered = true,
  compact = false,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center px-6 ${compact ? 'py-10' : 'py-16'} ${
        bordered ? 'bg-white border border-dashed border-slate-300 rounded-xl' : ''
      } ${className}`}
    >
      <div className={`relative flex items-center justify-center ${compact ? 'mb-5 h-20 w-20' : 'mb-6 h-28 w-28'}`}>
        <span className="absolute inset-0 rounded-full bg-indigo-50" />
        <span className={`absolute rounded-full bg-indigo-100/70 ${compact ? 'inset-2' : 'inset-3'}`} />
        <span
          className={`relative inline-flex items-center justify-center rounded-full bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200 ${
            compact ? 'h-11 w-11' : 'h-14 w-14'
          }`}
        >
          <Icon size={24} />
        </span>
      </div>

      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-slate-500">{description}</p>}

      {(action || secondaryAction) && (
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
          {action && (
            <Button icon={action.icon} onClick={action.onClick}>
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button variant="secondary" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.elementType,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  action: PropTypes.shape({
    label: PropTypes.string.isRequired,
    onClick: PropTypes.func.isRequired,
    icon: PropTypes.elementType,
  }),
  secondaryAction: PropTypes.shape({
    label: PropTypes.string.isRequired,
    onClick: PropTypes.func.isRequired,
  }),
  bordered: PropTypes.bool,
  compact: PropTypes.bool,
  className: PropTypes.string,
};