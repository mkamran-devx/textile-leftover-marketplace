import { Search, Filter, Sparkles, MapPin, Star } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Badge from '../components/ui/Badge';
import { mockListings } from '../data/mockData';

export default function Marketplace({ user, onSwitchRole }) {
  return (
    <Layout user={user} onSwitchRole={onSwitchRole}>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Marketplace</h1>
          <p className="text-slate-500 mt-1">Discover {mockListings.length} surplus fabric listings from verified sellers</p>
        </div>

        {/* Filters Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[240px] flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-2.5">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search by fabric type, quality, or seller..."
              className="bg-transparent outline-none w-full text-sm text-slate-700 placeholder:text-slate-400"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium text-slate-700">
            <Filter size={16} /> Filters
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium text-slate-700">
            <MapPin size={16} /> Location
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockListings.map((l) => (
            <div key={l.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition group">
              <div className="h-44 relative" style={{ background: l.image }}>
                <div className="absolute top-3 right-3">
                  <Badge variant="success">Grade {l.grade}</Badge>
                </div>
                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur px-2 py-1 rounded-md text-xs font-semibold text-slate-700">
                  {l.type}
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-lg text-slate-900 leading-tight">{l.title}</h3>
                </div>
                <div className="flex items-center gap-1 text-sm text-slate-500 mb-4">
                  <span>Sold by</span>
                  <span className="font-medium text-slate-700">{l.seller}</span>
                  <span className="mx-1">·</span>
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  <span className="text-slate-700 font-medium">4.8</span>
                </div>
                <div className="flex items-end justify-between mb-4">
                  <div>
                    <p className="text-2xl font-bold text-slate-900">PKR {l.price}</p>
                    <p className="text-xs text-slate-500">per meter</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-600">{l.qty}m</p>
                    <p className="text-xs text-slate-500">available</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-lg font-semibold text-sm transition">
                    Buy Now
                  </button>
                  <button className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white py-2.5 rounded-lg font-semibold text-sm transition flex items-center justify-center gap-1.5">
                    <Sparkles size={14} /> Negotiate
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}