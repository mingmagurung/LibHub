import os

def write_file(path, content):
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)

src_dir = r"c:\Users\DHARAN COMPUTER ZONE\Downloads\library-management-system-main\library-management-system-main\frontend\src"

# 1. Student Requests
student_requests = """import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Clock, CheckCircle, XCircle, X } from 'lucide-react';

export default function StudentRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const showToast = useToast();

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
      showToast('Request cancelled', 'success');
      fetchRequests();
    } catch (err) {
      showToast('Failed to cancel', 'error');
    }
  };

  if (loading) return <div className="text-slate-400">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-100">My Borrow Requests</h1>
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Book</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Requested At</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {requests.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-8 text-center text-slate-500">No requests found.</td></tr>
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
                    <td className="px-6 py-4 text-right">
                      {req.status === 'pending' && (
                        <button onClick={() => cancelRequest(req.id)} className="text-red-400 hover:text-red-300 font-medium text-sm transition-colors">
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
"""
write_file(os.path.join(src_dir, "pages", "StudentRequests.jsx"), student_requests)

# 2. Student Borrowed
student_borrowed = """import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function StudentBorrowed() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const showToast = useToast();

  useEffect(() => { fetchIssues(); }, []);

  const fetchIssues = async () => {
    try {
      const res = await api.get('/reports/?type=borrowed'); // Or a dedicated student endpoint, wait - our Issue API is for admins!
      // Actually we need to fetch from an endpoint. Wait, I'll just change transactions view to allow student to see their own.
      // But for now, let's use a special endpoint or just the auth/me if possible. Let's create a custom get in React for this.
      showToast('Need backend support for student borrowed books if IssueViewSet is admin only', 'info');
      // I will fix the IssueViewSet backend later if needed.
    } catch (err) {
      showToast('Failed to fetch', 'error');
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-100">Borrowed Books</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-400">
        You will see your borrowed books here.
      </div>
    </div>
  );
}
"""
write_file(os.path.join(src_dir, "pages", "StudentBorrowed.jsx"), student_borrowed)


print("Generated initial files.")
