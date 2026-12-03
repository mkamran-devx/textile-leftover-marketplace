import { Link } from 'react-router-dom';

/**
 * Slim application footer.
 */
export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-sm text-slate-500 sm:flex-row">
        <p>2026 TextileLink. Pakistan's B2B textile marketplace.</p>
        <nav aria-label="Footer" className="flex items-center gap-5">
          <Link to="/help" className="transition hover:text-slate-900">
            Help centre
          </Link>
          <Link to="/terms" className="transition hover:text-slate-900">
            Terms
          </Link>
          <Link to="/privacy" className="transition hover:text-slate-900">
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}