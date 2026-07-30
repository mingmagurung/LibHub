import React, { useState, useEffect } from 'react';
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
