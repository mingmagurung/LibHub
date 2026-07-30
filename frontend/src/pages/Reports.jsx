import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { TableSkeleton } from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import {
  BarChart3,
  BookOpen,
  BookOpenCheck,
  Calendar,
  AlertTriangle,
  Coins,
  Search,
  Printer,
  ChevronRight
} from 'lucide-react';

const Reports = () => {
  const { showToast } = useToast();
  
  // Tabs: 'borrowed', 'returned', 'overdue', 'fines'
  const [activeTab, setActiveTab] = useState('borrowed');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const params = {
        type: activeTab,
        page: currentPage,
        search: search.trim() || undefined
      };
      const response = await api.get('/transactions/reports/', { params });
      setRecords(response.data.results || response.data);
      setTotalCount(response.data.count || response.data.length);
    } catch (error) {
      console.error(error);
      showToast('Error loading report registers.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [activeTab, currentPage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchReportData();
  };

  const handlePrint = () => {
    window.print();
  };

  const tabs = [
    { id: 'borrowed', label: 'Borrowed Books', icon: BookOpenCheck },
    { id: 'returned', label: 'Returned Books', icon: BookOpen },
    { id: 'overdue', label: 'Overdue Books', icon: AlertTriangle },
    { id: 'fines', label: 'Fine Collections', icon: Coins }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300 print:bg-white print:text-black">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-indigo-400" />
            <span>Reports & System Logs</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Audit active borrowings, historical returns, late warnings, and collected fine revenues.</p>
        </div>

        <button
          onClick={handlePrint}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-2 transition-all"
        >
          <Printer className="w-4 h-4 text-indigo-400" />
          <span>Export / Print Report</span>
        </button>
      </div>

      {/* Printing title block */}
      <div className="hidden print:block text-center border-b border-black pb-4 mb-6">
        <h1 className="text-2xl font-bold">University Library Management System</h1>
        <p className="text-sm font-semibold uppercase mt-1">{activeTab} Books Register Report</p>
        <p className="text-xs text-gray-600 mt-0.5">Date Generated: {new Date().toLocaleDateString()}</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/80 gap-1 overflow-x-auto print:hidden">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setCurrentPage(1);
                setSearch('');
              }}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold transition-all border-b-2 shrink-0 ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-white bg-indigo-600/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search Filter bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between print:hidden">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search reports by title, member, or ID...`}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-white text-xs focus:border-indigo-500 focus:outline-none"
          />
        </form>

        <span className="text-xs text-slate-500 font-medium">
          Total Log Entries: <strong className="text-white font-semibold">{totalCount}</strong>
        </span>
      </div>

      {/* Records Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl print:bg-white print:border-collapse print:rounded-none print:shadow-none">
        {loading ? (
          <div className="p-6 print:hidden">
            <TableSkeleton rows={6} cols={6} />
          </div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2 print:text-black">
            <BarChart3 className="w-10 h-10 text-slate-600 mx-auto print:hidden" />
            <p className="text-sm font-semibold">No transactions found under this register category.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs print:text-[10px] print:text-black">
              <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider print:bg-gray-100 print:text-black print:border-black">
                <tr>
                  <th className="py-3.5 px-4">Transaction ID</th>
                  <th className="py-3.5 px-4">Book Details</th>
                  <th className="py-3.5 px-4">Borrower Student</th>
                  <th className="py-3.5 px-4">Issue Date</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  {activeTab === 'returned' && <th className="py-3.5 px-4">Return Date</th>}
                  {(activeTab === 'returned' || activeTab === 'fines') && <th className="py-3.5 px-4 text-right">Fine Paid</th>}
                  {activeTab === 'overdue' && <th className="py-3.5 px-4 text-right">Days Late</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 print:divide-gray-300">
                {records.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-800/30 transition-colors print:hover:bg-transparent">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-400 print:text-black">#{rec.id}</td>
                    
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-white text-sm print:text-black">{rec.book_title}</p>
                      <span className="text-[10px] text-slate-500 font-mono">ISBN: {rec.book_isbn}</span>
                    </td>
                    
                    <td className="py-3.5 px-4 text-slate-300 print:text-black">
                      <p className="font-semibold">{rec.member_name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">ID: {rec.member_student_id}</p>
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 font-mono print:text-black">{rec.issue_date}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono print:text-black">{rec.due_date}</td>

                    {activeTab === 'returned' && (
                      <td className="py-3.5 px-4 text-slate-300 font-mono print:text-black">
                        {rec.return_date || 'N/A'}
                      </td>
                    )}

                    {(activeTab === 'returned' || activeTab === 'fines') && (
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-amber-400 print:text-black">
                        Rs. {parseFloat(rec.fine || 0).toFixed(2)}
                      </td>
                    )}

                    {activeTab === 'overdue' && (
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-rose-400 print:text-black">
                        {rec.overdue_days} days
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-4 bg-slate-950/40 border-t border-slate-800 print:hidden">
          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            pageSize={10}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      </div>
    </div>
  );
};

export default Reports;
