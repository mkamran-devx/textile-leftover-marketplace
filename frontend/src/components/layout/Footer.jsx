import { useToast } from '../ui/Toast';

const LINKS = [
  { label: 'Help centre', message: 'The help centre opens at launch. Email support@textilelink.pk in the meantime.' },
  { label: 'Terms', message: 'Terms of Service will be published at launch.' },
  { label: 'Privacy', message: 'Privacy Policy will be published at launch.' },
];

/**
 * Slim application footer.
 */
export default function Footer() {
  const { showToast } = useToast();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-sm text-slate-500 sm:flex-row">
        <p>2026 TextileLink. Pakistan&apos;s B2B textile marketplace.</p>
        <nav aria-label="Footer" className="flex items-center gap-5">
          {LINKS.map(({ label, message }) => (
            <button
              key={label}
              type="button"
              onClick={() => showToast(message, 'info')}
              className="rounded transition hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {label}
            </button>
          ))}
        </nav>
      </div>
    </footer>
  );
}