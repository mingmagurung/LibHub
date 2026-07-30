import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { CreditCard } from 'lucide-react';

export default function StudentFines() {
  const [issuesWithFines, setIssuesWithFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => { fetchFines(); }, []);

  const fetchFines = async () => {
    try {
      const res1 = await api.get('/transactions/?status=Returned');
      const res2 = await api.get('/transactions/?status=Issued');
      const all = [...(res1.data.results || res1.data), ...(res2.data.results || res2.data)];
      
      const haveFines = all.filter(i => (i.fine > 0 || i.live_calculated_fine > 0) && i.fine_status !== 'not_applicable');
      setIssuesWithFines(haveFines);
    } catch (err) {
      showToast('Failed to fetch fines', 'error');
    } finally { setLoading(false); }
  };

  if (loading) return <div className="text-slate-400">Loading fines...</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-extrabold text-slate-100 flex items-center gap-2"><CreditCard className="w-6 h-6 text-red-500"/> My Fines</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Book</th>
                <th className="px-6 py-4">Due Date</th>
                <th className="px-6 py-4">Fine Amount</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {issuesWithFines.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-8 text-center text-emerald-500 font-medium">No fines! You are all cleared.</td></tr>
              ) : (
                issuesWithFines.map(iss => {
                    const fineAmount = iss.status === 'Returned' ? iss.fine : iss.live_calculated_fine;
                    return (
                  <tr key={iss.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-200">{iss.book_title}</td>
                    <td className="px-6 py-4 text-slate-400">{iss.due_date}</td>
                    <td className="px-6 py-4 font-bold text-red-400">NPR {fineAmount.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">
                       <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
                            iss.fine_status === 'paid' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            iss.fine_status === 'waived' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                            'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                            {iss.fine_status === 'not_applicable' ? 'UNPAID' : iss.fine_status.toUpperCase()}
                        </span>
                    </td>
                  </tr>
                )})
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
