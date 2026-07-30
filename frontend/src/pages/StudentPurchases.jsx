import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { ShoppingBag } from 'lucide-react';

export default function StudentPurchases() {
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

  if (loading) return <div className="text-slate-400">Loading purchases...</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-extrabold text-slate-100 flex items-center gap-2"><ShoppingBag className="w-6 h-6 text-indigo-500"/> My Purchases</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Book</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Total Amount</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {purchases.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">No purchases found.</td></tr>
              ) : (
                purchases.map(pur => (
                  <tr key={pur.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-200">{pur.book_title}</td>
                    <td className="px-6 py-4 text-slate-400">{pur.quantity}</td>
                    <td className="px-6 py-4 font-bold text-slate-200">NPR {pur.total_amount}</td>
                    <td className="px-6 py-4 text-slate-400">{new Date(pur.purchased_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
                            pur.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            pur.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                            {pur.status.toUpperCase()}
                        </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
