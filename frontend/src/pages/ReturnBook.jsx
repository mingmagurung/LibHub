import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  BookDown,
  Search,
  Calendar,
  Clock,
  Coins,
  AlertTriangle,
  CheckCircle2,
  User,
  BookOpen
} from 'lucide-react';

const ReturnBook = () => {
  const { showToast } = useToast();

  const [activeIssues, setActiveIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [returnDate, setReturnDate] = useState(new Date().toISOString().split('T')[0]);

  // Fine states
  const [overdueDays, setOverdueDays] = useState(0);
  const [calculatedFine, setCalculatedFine] = useState(0);

  const fetchActiveIssues = async () => {
    try {
      const response = await api.get('/transactions/?status=Issued&page_size=100');
      setActiveIssues(response.data.results || response.data);
    } catch (error) {
      console.error(error);
      showToast('Error loading active issue records.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveIssues();
  }, []);

  // Compute live fine when return date or selected issue changes
  useEffect(() => {
    if (selectedIssue && returnDate) {
      const due = new Date(selectedIssue.due_date);
      const ret = new Date(returnDate);
      
      due.setHours(0, 0, 0, 0);
      ret.setHours(0, 0, 0, 0);

      const diffTime = ret.getTime() - due.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 0) {
        setOverdueDays(diffDays);
        setCalculatedFine(diffDays * 5);
      } else {
        setOverdueDays(0);
        setCalculatedFine(0);
      }
    } else {
      setOverdueDays(0);
      setCalculatedFine(0);
    }
  }, [selectedIssue, returnDate]);

  const handleReturn = async (e) => {
    e.preventDefault();
    if (!selectedIssue) return;

    setSubmitting(true);
    try {
      await api.post(`/transactions/${selectedIssue.id}/return-book/`, {
        return_date: returnDate,
      });
      showToast('Book returned successfully! Copies inventory updated.', 'success');
      setSelectedIssue(null);
      fetchActiveIssues();
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.detail || 'Error processing return.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter issues based on search query
  const filteredIssues = activeIssues.filter((issue) => {
    const q = searchQuery.toLowerCase();
    return (
      issue.book_title.toLowerCase().includes(q) ||
      issue.book_isbn.toLowerCase().includes(q) ||
      issue.member_name.toLowerCase().includes(q) ||
      issue.member_student_id.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return <LoadingSpinner label="Opening returns desk..." />;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <BookDown className="w-7 h-7 text-emerald-400" />
          <span>Return Borrowed Book</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Select an active issued record to process the return. Automated fine calculations are performed instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Select Active Issue */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Search Active Borrowing Records ({activeIssues.length})
            </h3>
            
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by student name, ID, book title, or ISBN..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {filteredIssues.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">No matching issued records found.</p>
              ) : (
                filteredIssues.map((issue) => (
                  <div
                    key={issue.id}
                    onClick={() => setSelectedIssue(issue)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      selectedIssue?.id === issue.id
                        ? 'bg-indigo-600/10 border-indigo-500/80 shadow-md'
                        : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-white line-clamp-1">{issue.book_title}</h4>
                        <p className="text-xs text-slate-400">Borrower: {issue.member_name} ({issue.member_student_id})</p>
                      </div>
                      {issue.is_overdue && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          Overdue
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span>Issued: {issue.issue_date}</span>
                      <span>Due: {issue.due_date}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Return Form / Receipt */}
        <div className="lg:col-span-1">
          {selectedIssue ? (
            <form onSubmit={handleReturn} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-6 shadow-xl sticky top-24">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Return Transaction Details</span>
              </h3>

              <div className="space-y-4">
                {/* Book Info Summary */}
                <div className="p-3 bg-slate-950/60 rounded-2xl border border-slate-800 text-xs">
                  <p className="font-bold text-white leading-tight line-clamp-2 mb-1">{selectedIssue.book_title}</p>
                  <p className="text-[11px] text-slate-400">ISBN: {selectedIssue.book_isbn}</p>
                  <p className="text-[11px] text-slate-400 mt-2 font-medium">Borrower: {selectedIssue.member_name}</p>
                  <p className="text-[10px] text-slate-500">Student ID: {selectedIssue.member_student_id}</p>
                </div>

                {/* Due Date Indicator */}
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-medium">Due Date</span>
                  <span className="font-semibold text-slate-200 font-mono">{selectedIssue.due_date}</span>
                </div>

                {/* Return Date Input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">Return Date</label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      required
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Late Days & Fines Panel */}
                <div className={`p-4 rounded-2xl border ${
                  calculatedFine > 0 
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-300' 
                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                }`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-medium">Overdue Days</span>
                    <span className="text-sm font-bold font-mono">{overdueDays} days</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-white/10 pt-2">
                    <span className="text-xs font-bold flex items-center gap-1">
                      <Coins className="w-4 h-4" />
                      <span>Late Fine</span>
                    </span>
                    <span className="text-base font-extrabold font-mono">Rs. {calculatedFine.toFixed(2)}</span>
                  </div>
                </div>

                {calculatedFine > 0 && (
                  <p className="text-[10px] text-amber-400 italic leading-tight">
                    * Make sure to collect fine amount of Rs. {calculatedFine} from student Alex before confirming this return.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-bold shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <BookDown className="w-4 h-4" />
                  )}
                  <span>Process Return</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-slate-500 space-y-3 sticky top-24">
              <BookOpen className="w-10 h-10 text-slate-700 mx-auto" />
              <p className="text-xs font-medium">Select an issued book record from the list on the left to begin.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReturnBook;
