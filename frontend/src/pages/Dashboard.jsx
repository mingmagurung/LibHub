import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  BookOpen,
  CheckCircle2,
  BookUp,
  Users,
  AlertTriangle,
  Coins,
  ArrowUpRight,
  Clock,
  Plus,
  BookDown,
  ChevronRight
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const response = await api.get('/transactions/dashboard-stats/');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load dashboard metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard analytics..." />;
  }

  const statCards = [
    {
      title: 'Total Books Catalog',
      value: stats?.total_books || 0,
      subtext: `${stats?.total_copies || 0} total physical copies`,
      icon: BookOpen,
      color: 'from-blue-600 to-indigo-600',
      iconBg: 'bg-blue-500/10 text-blue-400 border-blue-500/20'
    },
    {
      title: 'Available Copies',
      value: stats?.available_copies || 0,
      subtext: 'Ready to issue',
      icon: CheckCircle2,
      color: 'from-emerald-600 to-teal-600',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    },
    {
      title: 'Borrowed Copies',
      value: stats?.borrowed_copies || 0,
      subtext: 'Currently issued out',
      icon: BookUp,
      color: 'from-indigo-600 to-violet-600',
      iconBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
    },
    {
      title: 'Registered Members',
      value: stats?.total_members || 0,
      subtext: `${stats?.active_members || 0} active students`,
      icon: Users,
      color: 'from-sky-600 to-cyan-600',
      iconBg: 'bg-sky-500/10 text-sky-400 border-sky-500/20'
    },
    {
      title: 'Overdue Books',
      value: stats?.overdue_books || 0,
      subtext: 'Pending immediate return',
      icon: AlertTriangle,
      color: 'from-rose-600 to-amber-600',
      iconBg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      highlight: (stats?.overdue_books || 0) > 0
    },
    {
      title: 'Total Fine Revenue',
      value: `Rs. ${stats?.total_fines_collected?.toFixed(2) || '0.00'}`,
      subtext: 'Collected from returns',
      icon: Coins,
      color: 'from-amber-600 to-orange-600',
      iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Library Analytics & Command Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">Real-time overview of catalog, member activity, and transactions.</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/issue"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all"
          >
            <BookUp className="w-4 h-4" />
            <span>Issue Book</span>
          </Link>
          <Link
            to="/return"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 flex items-center gap-2 transition-all"
          >
            <BookDown className="w-4 h-4 text-emerald-400" />
            <span>Return Book</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className={`p-6 rounded-2xl bg-slate-900 border transition-all duration-200 hover:scale-[1.02] ${
                card.highlight
                  ? 'border-rose-500/50 bg-gradient-to-br from-rose-950/20 via-slate-900 to-slate-900'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl border ${card.iconBg}`}>
                  <Icon className="w-6 h-6" />
                </div>
                {card.highlight && (
                  <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse">
                    Action Required
                  </span>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">{card.title}</p>
                <h3 className="text-3xl font-extrabold text-white tracking-tight">{card.value}</h3>
                <p className="text-xs text-slate-500 mt-1 font-medium">{card.subtext}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Category Breakdown & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category Breakdown */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Catalog Categories</h3>
            <Link to="/books" className="text-xs text-indigo-400 hover:underline flex items-center gap-1 font-semibold">
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3 pt-2">
            {stats?.category_distribution?.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No categories registered.</p>
            ) : (
              stats?.category_distribution?.map((cat, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">{cat.name}</span>
                    <span className="font-mono text-slate-400">{cat.count} books</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, ((cat.count / (stats?.total_books || 1)) * 100))}%`
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Issues */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Recent Book Issues</h3>
              <p className="text-xs text-slate-400">Active borrowing records</p>
            </div>
            <Link to="/reports?type=borrowed" className="text-xs text-indigo-400 hover:underline flex items-center gap-1 font-semibold">
              <span>Full Log</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="pb-3 px-2">Book Title</th>
                  <th className="pb-3 px-2">Member</th>
                  <th className="pb-3 px-2">Issue Date</th>
                  <th className="pb-3 px-2">Due Date</th>
                  <th className="pb-3 px-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {stats?.recent_issues?.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-slate-500">No active issues found.</td>
                  </tr>
                ) : (
                  stats?.recent_issues?.map((issue) => (
                    <tr key={issue.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-2 font-semibold text-white max-w-[180px] truncate">{issue.book_title}</td>
                      <td className="py-3 px-2 text-slate-300">
                        <div>{issue.member_name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{issue.member_student_id}</div>
                      </td>
                      <td className="py-3 px-2 text-slate-400 font-mono">{issue.issue_date}</td>
                      <td className="py-3 px-2 font-mono">
                        <span className={issue.is_overdue ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                          {issue.due_date}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right">
                        {issue.is_overdue ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            Overdue ({issue.overdue_days}d)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            Issued
                          </span>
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
    </div>
  );
};

export default Dashboard;
