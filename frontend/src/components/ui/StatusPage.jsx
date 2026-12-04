import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import Button from './Button';
import Logo from './Logo';

const TONES = {
  indigo: { code: 'text-indigo-600', bubble: 'bg-indigo-50 text-indigo-600' },
  amber: { code: 'text-amber-600', bubble: 'bg-amber-50 text-amber-600' },
  rose: { code: 'text-rose-600', bubble: 'bg-rose-50 text-rose-600' },
};

/**
 * Full-page status screen used for 404, 403, 500, offline and maintenance.
 * @param {{
 *  code?: string,
 *  icon: React.ElementType,
 *  tone?: 'indigo'|'amber'|'rose',
 *  title: string,
 *  description: string,
 *  actions?: Array<{ label: string, onClick: Function, icon?: React.ElementType, variant?: string, loading?: boolean, disabled?: boolean }>,
 *  fullPage?: boolean,
 *  children?: React.ReactNode
 * }} props
 * With `fullPage` (default) it renders its own header and footer. Set it to false to render inside the app shell.
 */
export default function StatusPage({ code, icon: Icon, tone = 'indigo', title, description, actions = [], fullPage = true, children }) {
  const style = TONES[tone];

  const body = (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
      <span className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${style.bubble}`}>
        <Icon size={24} />
      </span>
      {code && <p className={`mt-6 text-7xl font-bold tracking-tight sm:text-8xl ${style.code}`}>{code}</p>}
      <h1 className={`${code ? 'mt-4' : 'mt-6'} text-3xl font-bold text-slate-900`}>{title}</h1>
      <p className="mt-3 max-w-lg text-sm text-slate-500">{description}</p>

      {actions.length > 0 && (
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {actions.map((action) => (
            <Button
              key={action.label}
              variant={action.variant || 'primary'}
              icon={action.icon}
              loading={action.loading}
              disabled={action.disabled}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}

      {children && <div className="mt-10 w-full">{children}</div>}
    </div>
  );

  if (!fullPage) {
    return <div className="px-6 py-12">{body}</div>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="flex h-16 items-center border-b border-slate-200 bg-white px-6">
        <Link
          to="/"
          aria-label="TextileLink home"
          className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Logo size="md" />
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-6 py-16">{body}</main>
      <footer className="border-t border-slate-200 bg-white px-6 py-5 text-center text-sm text-slate-500">
        2026 TextileLink. Pakistan&apos;s B2B textile marketplace.
      </footer>
    </div>
  );
}

StatusPage.propTypes = {
  code: PropTypes.string,
  icon: PropTypes.elementType.isRequired,
  tone: PropTypes.oneOf(['indigo', 'amber', 'rose']),
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  actions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      onClick: PropTypes.func.isRequired,
      icon: PropTypes.elementType,
      variant: PropTypes.string,
      loading: PropTypes.bool,
      disabled: PropTypes.bool,
    })
  ),
  fullPage: PropTypes.bool,
  children: PropTypes.node,
};