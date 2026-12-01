import { useState } from 'react';
import { CheckCircle, XCircle, FileText, AlertCircle, ShieldCheck } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Badge from '../components/ui/Badge';
import { mockPendingSellers } from '../data/mockData';

export default function AdminPanel({ user, onSwitchRole }) {
  const [sellers, setSellers] = useState(mockPendingSellers);

  const handleAction = (id, action) => {
    setSellers(sellers.filter(s => s.id !== id));
  };

  return (
    <Layout user={user} onSwitchRole={onSwitchRole}>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <ShieldCheck className="text-indigo-600" size={32} /> Admin Verification
            </h1>
            <p className="text-slate-500 mt-1">Review seller evidence (NTN, CNIC, SECP) before approving</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 flex items-center gap-2">
            <AlertCircle size={18} className="text-amber-600" />
            <span className="text-sm font-semibold text-amber-800">{sellers.length} pending review</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-5 mb-8">
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-sm text-slate-500">Pending Review</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">{sellers.length}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-sm text-slate-500">Approved Today</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">7</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-sm text-slate-500">Rejected Today</p>
            <p className="text-3xl font-bold text-rose-600 mt-1">2</p>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">Verification Queue</h2>
          </div>
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs uppercase tracking-wider text-slate-500 font-semibold">
                <th className="px-6 py-3">Business Name</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">NTN</th>
                <th className="px-6 py-3">CNIC</th>
                <th className="px-6 py-3">Applied</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sellers.length === 0 ? (
                <tr><td colSpan="7" className="px-6 py-12 text-center text-slate-500">All caught up! No pending verifications.</td></tr>
              ) : sellers.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-semibold text-slate-900">{s.name}</td>
                  <td className="px-6 py-4"><Badge variant="purple">{s.businessType}</Badge></td>
                  <td className="px-6 py-4 text-slate-600 text-sm">{s.email}</td>
                  <td className="px-6 py-4 font-mono text-sm text-slate-600">{s.ntn}</td>
                  <td className="px-6 py-4 font-mono text-sm text-slate-600">{s.cnic}</td>
                  <td className="px-6 py-4 text-slate-500 text-sm">{s.appliedOn}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700" title="View Documents">
                        <FileText size={16} />
                      </button>
                      <button
                        onClick={() => handleAction(s.id, 'approve')}
                        className="flex items-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm font-semibold transition"
                      >
                        <CheckCircle size={14} /> Approve
                      </button>
                      <button
                        onClick={() => handleAction(s.id, 'reject')}
                        className="flex items-center gap-1 bg-rose-500 hover:bg-rose-600 text-white px-3 py-2 rounded-lg text-sm font-semibold transition"
                      >
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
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