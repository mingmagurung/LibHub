import os
import textwrap

src_dir = r"c:\Users\DHARAN COMPUTER ZONE\Downloads\library-management-system-main\library-management-system-main\frontend\src"

files_to_write = {
    # 1. Student Requests
    "pages/StudentRequests.jsx": """import React, { useState, useEffect } from 'react';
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
""",

    # 2. Student Borrowed
    "pages/StudentBorrowed.jsx": """import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Clock } from 'lucide-react';

export default function StudentBorrowed() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => { fetchIssues(); }, []);

  const fetchIssues = async () => {
    try {
      const res = await api.get('/transactions/?status=Issued');
      setIssues(res.data.results || res.data);
    } catch (err) {
      showToast('Failed to fetch borrowed books', 'error');
    } finally { setLoading(false); }
  };

  if (loading) return <div className="text-slate-400">Loading issues...</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-extrabold text-slate-100 flex items-center gap-2"><Clock className="w-6 h-6 text-blue-500"/> Borrowed Books</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {issues.length === 0 ? (
           <p className="text-slate-500 col-span-full">You have not borrowed any books currently.</p>
        ) : (
          issues.map(issue => (
            <div key={issue.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
               <h3 className="text-lg font-bold text-slate-100 mb-2 truncate" title={issue.book_title}>{issue.book_title}</h3>
               <div className="space-y-1 text-sm text-slate-400">
                  <p>Issue Date: <span className="text-slate-200">{issue.issue_date}</span></p>
                  <p>Due Date: <span className={`font-semibold ${issue.is_overdue ? 'text-red-400' : 'text-slate-200'}`}>{issue.due_date}</span></p>
                  {issue.is_overdue && <p className="text-red-400">Overdue by {issue.overdue_days} days!</p>}
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
""",

    # 3. Student Fines
    "pages/StudentFines.jsx": """import React, { useState, useEffect } from 'react';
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
""",

    # 4. Student Purchases
    "pages/StudentPurchases.jsx": """import React, { useState, useEffect } from 'react';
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
""",

    # 5. Admin Requests
    "pages/admin/AdminRequests.jsx": """import React, { useState, useEffect } from 'react';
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
""",

    # 6. Admin Fines
    "pages/admin/AdminFines.jsx": """import React, { useState, useEffect } from 'react';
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
""",

    # 7. Admin Purchases
    "pages/admin/AdminPurchases.jsx": """import React, { useState, useEffect } from 'react';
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
"""
}

for path, content in files_to_write.items():
    folder = os.path.dirname(os.path.join(src_dir, path))
    if not os.path.exists(folder):
        os.makedirs(folder)
    with open(os.path.join(src_dir, path), "w", encoding="utf-8") as f:
        f.write(content)

print("All components written.")
