import Navbar from './Navbar';

export default function Layout({ user, onSwitchRole, children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} onSwitchRole={onSwitchRole} />
      <main>{children}</main>
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-4 text-center text-xs text-slate-500">
          © 2026 TextileLink · Digital Textile Leftover Supply Chain Platform · FYP
        </div>
      </footer>
    </div>
  );
}