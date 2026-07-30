import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminRequests() {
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

  const handleAction = async (id, action) => {
    try {
        await api.patch(`/borrow-requests/${id}/${action}/`);
        showToast(`Request ${action}d successfully.`, 'success');
        fetchRequests();
    } catch(err) {
        showToast(err.response?.data?.detail || 'Action failed', 'error');
    }
  }

  if (loading) return <div className="text-slate-400">Loading requests...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-100">Borrow Requests</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Book</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {requests.map(req => (
                  <tr key={req.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 text-slate-400">{req.member_name} ({req.member_student_id})</td>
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
                    <td className="px-6 py-4 text-right space-x-2">
                      {req.status === 'pending' && (
                        <>
                          <button onClick={() => handleAction(req.id, 'approve')} className="text-emerald-400 hover:text-emerald-300 font-medium px-3 py-1 bg-emerald-500/10 rounded border border-emerald-500/20">Approve</button>
                          <button onClick={() => handleAction(req.id, 'reject')} className="text-red-400 hover:text-red-300 font-medium px-3 py-1 bg-red-500/10 rounded border border-red-500/20">Reject</button>
                        </>
                      )}
                      {req.status === 'approved' && (
                          <button onClick={() => handleAction(req.id, 'issue')} className="text-indigo-400 hover:text-indigo-300 font-medium px-3 py-1 bg-indigo-500/10 rounded border border-indigo-500/20">Issue Book Now</button>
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
