import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  BookUp,
  User,
  Book,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Clock,
  Info
} from 'lucide-react';

const IssueBook = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const preselectedBookId = searchParams.get('bookId');

  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const defaultDueStr = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    member: '',
    book: preselectedBookId || '',
    issue_date: todayStr,
    due_date: defaultDueStr,
  });

  const [selectedBookObj, setSelectedBookObj] = useState(null);
  const [selectedMemberObj, setSelectedMemberObj] = useState(null);

  const fetchData = async () => {
    try {
      const [membersRes, booksRes] = await Promise.all([
        api.get('/members/?page_size=100&status=Active'),
        api.get('/books/?page_size=100&status=Active')
      ]);
      setMembers(membersRes.data.results || membersRes.data);
      setBooks(booksRes.data.results || booksRes.data);
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
      showToast('Error loading members or books.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.book && books.length > 0) {
      const found = books.find((b) => b.id.toString() === formData.book.toString());
      setSelectedBookObj(found || null);
    } else {
      setSelectedBookObj(null);
    }
  }, [formData.book, books]);

  useEffect(() => {
    if (formData.member && members.length > 0) {
      const found = members.find((m) => m.id.toString() === formData.member.toString());
      setSelectedMemberObj(found || null);
    } else {
      setSelectedMemberObj(null);
    }
  }, [formData.member, members]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.member || !formData.book) {
      showToast('Please select both a student member and a book.', 'warning');
      return;
    }

    if (selectedBookObj && selectedBookObj.available_copies <= 0) {
      showToast('Selected book has no available copies left.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/transactions/', formData);
      showToast('Book issued successfully! Stock updated.', 'success');
      navigate('/');
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.book?.[0] || error.response?.data?.member?.[0] || error.response?.data?.due_date?.[0] || 'Error issuing book.';
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const setPresetDueDate = (days) => {
    const issueDateObj = new Date(formData.issue_date || Date.now());
    const newDueDate = new Date(issueDateObj.getTime() + days * 24 * 60 * 60 * 1000);
    setFormData({ ...formData, due_date: newDueDate.toISOString().split('T')[0] });
  };

  if (loading) {
    return <LoadingSpinner label="Preparing book issue terminal..." />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <BookUp className="w-7 h-7 text-indigo-400" />
          <span>Issue Book to Member</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Record a new borrowing transaction. Book stock is updated atomically upon submission.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Inputs */}
        <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
          {/* Member Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-400" />
              <span>Select Student Member *</span>
            </label>
            <select
              required
              value={formData.member}
              onChange={(e) => setFormData({ ...formData, member: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
            >
              <option value="">-- Choose Student Member --</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.student_id}) - {m.department}
                </option>
              ))}
            </select>
          </div>

          {/* Book Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Book className="w-4 h-4 text-indigo-400" />
              <span>Select Book from Catalog *</span>
            </label>
            <select
              required
              value={formData.book}
              onChange={(e) => setFormData({ ...formData, book: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
            >
              <option value="">-- Choose Book --</option>
              {books.map((b) => (
                <option key={b.id} value={b.id} disabled={b.available_copies <= 0}>
                  {b.title} (Available: {b.available_copies}/{b.total_copies}) {b.available_copies <= 0 ? '[OUT OF STOCK]' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-800 pt-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300 mb-1">Issue Date</label>
              <input
                type="date"
                required
                value={formData.issue_date}
                onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-300">Due Date</label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPresetDueDate(7)}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-mono"
                  >
                    +7d
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresetDueDate(14)}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-mono"
                  >
                    +14d
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresetDueDate(30)}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-mono"
                  >
                    +30d
                  </button>
                </div>
              </div>
              <input
                type="date"
                required
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || (selectedBookObj && selectedBookObj.available_copies <= 0)}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-bold shadow-xl shadow-indigo-600/30 flex items-center gap-2 disabled:opacity-40"
            >
              {submitting ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <BookUp className="w-4 h-4" />
              )}
              <span>Confirm & Issue Book</span>
            </button>
          </div>
        </div>

        {/* Live Summary Card */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3 flex items-center gap-2">
              <Info className="w-4 h-4 text-indigo-400" />
              <span>Issue Summary</span>
            </h3>

            {/* Book Info */}
            <div>
              <p className="text-[11px] font-semibold text-slate-400">Selected Book</p>
              {selectedBookObj ? (
                <div className="mt-1.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <p className="text-xs font-bold text-white line-clamp-1">{selectedBookObj.title}</p>
                  <p className="text-[11px] text-slate-400">by {selectedBookObj.author}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="text-indigo-400 font-mono">ISBN: {selectedBookObj.isbn}</span>
                    <span className={`font-bold ${selectedBookObj.available_copies > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {selectedBookObj.available_copies} available
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 mt-1 italic">No book selected</p>
              )}
            </div>

            {/* Member Info */}
            <div>
              <p className="text-[11px] font-semibold text-slate-400">Borrower Member</p>
              {selectedMemberObj ? (
                <div className="mt-1.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <p className="text-xs font-bold text-white">{selectedMemberObj.name}</p>
                  <p className="text-[11px] text-slate-400">{selectedMemberObj.department} ({selectedMemberObj.student_id})</p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 mt-1 italic">No member selected</p>
              )}
            </div>

            {/* Fine Policy Banner */}
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs space-y-1">
              <p className="font-bold flex items-center gap-1 text-amber-400">
                <Clock className="w-3.5 h-3.5" />
                <span>Overdue Fine Policy</span>
              </p>
              <p className="text-[11px] text-amber-300/80">Late returns incur an automatic fine of <strong className="text-amber-200">Rs. 5 per day</strong> past due date.</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default IssueBook;
