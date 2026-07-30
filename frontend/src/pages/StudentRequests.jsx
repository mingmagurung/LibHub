import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { BookOpen, AlertCircle } from 'lucide-react';

export default function StudentRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    try {
      const res = await api.get('/borrow-requests/');
      setRequests(res.data.results || res.data);
    } catch (err) {
      showToast('Failed to fetch requests', 'error');
    } finally { setLoading(false); }
  };

  const cancelRequest = async (id) => {
    try {
      await api.patch(`/borrow-requests/${id}/cancel/`);
      showToast('Request cancelled successfully', 'success');
      fetchRequests();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to cancel', 'error');
    }
  };

  if (loading) return <div className="text-slate-400">Loading requests...</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-extrabold text-slate-100 flex items-center gap-2"><BookOpen className="w-6 h-6 text-blue-500"/> My Borrow Requests</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Book</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Requested At</th>
                <th className="px-6 py-4">Notes</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {requests.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">No requests found.</td></tr>
              ) : (
                requests.map(req => (
                  <tr key={req.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-200">{req.book_title}</td>
                    <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
                            req.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            req.status === 'approved' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                            req.status === 'collected' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                            {req.status.toUpperCase()}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{new Date(req.requested_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-slate-400">{req.rejection_reason || '-'}</td>
                    <td className="px-6 py-4 text-right">
                      {req.status === 'pending' && (
                        <button onClick={() => cancelRequest(req.id)} className="text-red-400 hover:text-red-300 font-medium text-sm transition-colors border border-red-500/20 px-3 py-1 rounded-md bg-red-500/10">
                          Cancel
                        </button>
                      )}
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
