import { useNavigate } from 'react-router-dom';
import Logo from '../components/ui/logo';
import { Lock, Mail, ArrowRight } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Left: Brand Panel */}
      <div className="hidden md:flex bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 p-12 flex-col justify-between text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-300 rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <Logo size="lg" dark />
        </div>
        <div className="relative z-10">
          <h1 className="text-4xl font-bold leading-tight mb-4">
            Connect. Trade.<br />Grow your textile business.
          </h1>
          <p className="text-lg text-indigo-100 max-w-md">
            The leading B2B marketplace for Pakistan's textile industry. Source surplus fabric, negotiate with AI, and grow your business — all in one platform.
          </p>
          <div className="flex gap-8 mt-10">
            <div>
              <p className="text-3xl font-bold">2,400+</p>
              <p className="text-sm text-indigo-200">Verified Sellers</p>
            </div>
            <div>
              <p className="text-3xl font-bold">PKR 850M+</p>
              <p className="text-sm text-indigo-200">Traded Volume</p>
            </div>
            <div>
              <p className="text-3xl font-bold">4.9★</p>
              <p className="text-sm text-indigo-200">User Rating</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-indigo-200 relative z-10">© 2026 TextileLink · FYP · University of Lahore</p>
      </div>

      {/* Right: Form */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="md:hidden mb-8"><Logo size="md" /></div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome back</h2>
          <p className="text-slate-500 mb-8">Sign in to your TextileLink account</p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  defaultValue="factory@gmail.com"
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  defaultValue="SecurePassword123"
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600">
                <input type="checkbox" className="rounded" defaultChecked /> Remember me
              </label>
              <a href="#" className="text-indigo-600 hover:underline font-medium">Forgot password?</a>
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              Sign In <ArrowRight size={18} />
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            New to TextileLink? <a href="#" className="text-indigo-600 font-semibold hover:underline">Create an account</a>
          </p>
        </div>
      </div>
    </div>
  );
}