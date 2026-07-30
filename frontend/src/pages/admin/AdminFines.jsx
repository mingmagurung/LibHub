import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminFines() {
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

  const handleAction = async (id, action) => {
    try {
        await api.patch(`/transactions/${id}/${action}/`);
        showToast(`Fine ${action === 'mark-paid' ? 'paid' : 'waived'} successfully.`, 'success');
        fetchFines();
    } catch(err) {
        showToast(err.response?.data?.detail || 'Action failed', 'error');
    }
  }

  if (loading) return <div className="text-slate-400">Loading fines...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-100">Fine Settlements</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Book</th>
                <th className="px-6 py-4">Fine Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {issuesWithFines.map(iss => {
                    const fineAmount = iss.status === 'Returned' ? iss.fine : iss.live_calculated_fine;
                    return (
                  <tr key={iss.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 text-slate-400">{iss.member_name} ({iss.member_student_id})</td>
                    <td className="px-6 py-4 font-medium text-slate-200">{iss.book_title}</td>
                    <td className="px-6 py-4 font-bold text-red-400">NPR {fineAmount.toFixed(2)}</td>
                    <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${iss.fine_status === 'paid' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : iss.fine_status === 'waived' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                            {iss.fine_status === 'not_applicable' ? 'UNPAID' : iss.fine_status.toUpperCase()}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                       {iss.fine_status !== 'paid' && iss.fine_status !== 'waived' && (
                        <>
                          <button onClick={() => handleAction(iss.id, 'mark-paid')} className="text-emerald-400 hover:text-emerald-300 font-medium px-3 py-1 bg-emerald-500/10 rounded border border-emerald-500/20">Mark Paid</button>
                          <button onClick={() => handleAction(iss.id, 'waive')} className="text-blue-400 hover:text-blue-300 font-medium px-3 py-1 bg-blue-500/10 rounded border border-blue-500/20">Waive</button>
                        </>
                      )}
                    </td>
                  </tr>
              )})}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
