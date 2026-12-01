import { Package, TrendingUp, Clock, DollarSign, Plus, Eye } from 'lucide-react';
import Layout from '../components/layout/Layout';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import { mockOrders } from '../data/mockData';

const statusVariants = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  DISPATCHED: 'purple',
  DELIVERED: 'success',
  COMPLETED: 'success',
  CANCELLED: 'danger',
};

export default function SellerDashboard({ user, onSwitchRole }) {
  return (
    <Layout user={user} onSwitchRole={onSwitchRole}>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, {user?.name}. Here's what's happening today.</p>
          </div>
          <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition">
            <Plus size={18} /> New Listing
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <StatCard label="Total Revenue" value="PKR 153,000" change="+12.5%" icon={DollarSign} color="emerald" />
          <StatCard label="Active Listings" value="5" change="+2" icon={Package} color="indigo" />
          <StatCard label="Pending Orders" value="2" change="+1" icon={Clock} color="amber" />
          <StatCard label="Total Orders" value="28" change="+8.3%" icon={TrendingUp} color="blue" />
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
              <p className="text-sm text-slate-500">Your latest incoming orders</p>
            </div>
            <button className="text-sm text-indigo-600 hover:underline font-semibold">View All</button>
          </div>
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs uppercase tracking-wider text-slate-500 font-semibold">
                <th className="px-6 py-3">Order ID</th>
                <th className="px-6 py-3">Buyer</th>
                <th className="px-6 py-3">Quantity</th>
                <th className="px-6 py-3">Total</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mockOrders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-semibold text-indigo-600">{o.id}</td>
                  <td className="px-6 py-4 text-slate-700">{o.buyer}</td>
                  <td className="px-6 py-4 text-slate-700">{o.qty}m</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">PKR {o.total.toLocaleString()}</td>
                  <td className="px-6 py-4"><Badge variant={statusVariants[o.status]}>{o.status}</Badge></td>
                  <td className="px-6 py-4 text-slate-500 text-sm">{o.date}</td>
                  <td className="px-6 py-4">
                    <button className="p-1.5 rounded hover:bg-slate-100"><Eye size={16} className="text-slate-500" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}