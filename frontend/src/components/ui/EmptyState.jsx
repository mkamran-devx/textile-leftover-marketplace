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
 *  className?: string
 * }} props
 */
export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  secondaryAction,
  bordered = true,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center px-6 py-16 ${
        bordered ? 'bg-white border border-dashed border-slate-300 rounded-xl' : ''
      } ${className}`}
    >
      <div className="relative mb-6 flex h-28 w-28 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-indigo-50" />
        <span className="absolute inset-3 rounded-full bg-indigo-100/70" />
        <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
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
  className: PropTypes.string,
};