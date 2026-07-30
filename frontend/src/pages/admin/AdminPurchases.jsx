import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminPurchases() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => { fetchPurchases(); }, []);

  const fetchPurchases = async () => {
    try {
      const res = await api.get('/purchases/');
      setPurchases(res.data.results || res.data);
    } catch (err) {
      showToast('Failed to fetch purchases', 'error');
    } finally { setLoading(false); }
  };

  const handleAction = async (id, action) => {
    try {
        await api.patch(`/purchases/${id}/${action}/`);
        showToast(`Purchase ${action}d successfully.`, 'success');
        fetchPurchases();
    } catch(err) {
        showToast(err.response?.data?.detail || 'Action failed', 'error');
    }
  }

  if (loading) return <div className="text-slate-400">Loading purchases...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-100">Purchases</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Book</th>
                <th className="px-6 py-4">Total Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {purchases.map(pur => (
                  <tr key={pur.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 text-slate-400">{pur.member_name} ({pur.member_student_id})</td>
                    <td className="px-6 py-4 font-medium text-slate-200">{pur.book_title} x{pur.quantity}</td>
                    <td className="px-6 py-4 font-bold text-slate-200">NPR {pur.total_amount}</td>
                    <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
                            pur.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            pur.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                            {pur.status.toUpperCase()}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {pur.status === 'pending' && (
                        <>
                          <button onClick={() => handleAction(pur.id, 'complete')} className="text-emerald-400 hover:text-emerald-300 font-medium px-3 py-1 bg-emerald-500/10 rounded border border-emerald-500/20">Mark Completed</button>
                          <button onClick={() => handleAction(pur.id, 'cancel')} className="text-red-400 hover:text-red-300 font-medium px-3 py-1 bg-red-500/10 rounded border border-red-500/20">Cancel</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
