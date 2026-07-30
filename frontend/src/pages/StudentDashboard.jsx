import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { BookOpen, Hand, AlertCircle, CreditCard, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        borrowed: 0,
        pending: 0,
        overdue: 0,
        fine: 0,
        recent: []
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Fetch issues
                const issuesRes1 = await api.get('/transactions/?status=Issued');
                const issuesRes2 = await api.get('/transactions/?status=Returned');
                const issues = [...(issuesRes1.data.results || issuesRes1.data), ...(issuesRes2.data.results || issuesRes2.data)];
                
                // Fetch requests
                const reqRes = await api.get('/borrow-requests/');
                const reqs = reqRes.data.results || reqRes.data;

                const currentlyBorrowed = (issuesRes1.data.results || issuesRes1.data).length;
                const pendingReqs = reqs.filter(r => r.status === 'pending').length;
                
                let overdueCount = 0;
                let totalFine = 0;
                
                issues.forEach(iss => {
                    if (iss.is_overdue && iss.status === 'Issued') overdueCount++;
                    if (iss.fine_status !== 'paid' && iss.fine_status !== 'waived') {
                        let fineAmt = iss.status === 'Returned' ? iss.fine : iss.live_calculated_fine;
                        totalFine += parseFloat(fineAmt || 0);
                    }
                });

                setStats({
                    borrowed: currentlyBorrowed,
                    pending: pendingReqs,
                    overdue: overdueCount,
                    fine: totalFine,
                    recent: (issuesRes1.data.results || issuesRes1.data).slice(0, 3)
                });
            } catch (err) {
                console.error(err);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header>
                 <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-3">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
                         Welcome back, {user?.name}
                    </span>
                </h1>
                <p className="text-slate-400 mt-2 text-lg">Here is your digital library overview.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardCard title="Currently Borrowed" value={stats.borrowed} icon={BookOpen} color="text-emerald-400" bg="bg-emerald-500/10" border="border-emerald-500/20" link="/student/borrowed" />
                <DashboardCard title="Pending Requests" value={stats.pending} icon={Hand} color="text-amber-400" bg="bg-amber-500/10" border="border-amber-500/20" link="/student/requests" />
                <DashboardCard title="Overdue Books" value={stats.overdue} icon={AlertCircle} color="text-rose-400" bg="bg-rose-500/10" border="border-rose-500/20" link="/student/borrowed" />
                <DashboardCard title="Total Unpaid Fine" value={`NPR ${stats.fine.toFixed(2)}`} icon={CreditCard} color="text-indigo-400" bg="bg-indigo-500/10" border="border-indigo-500/20" link="/student/fines" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 mt-8">
                <div className="bg-slate-900 shadow-xl shadow-slate-950/50 rounded-2xl p-8 border border-slate-800">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2"><Clock className="w-5 h-5 text-blue-500"/> Upcoming Due Dates</h2>
                        <Link to="/student/borrowed" className="text-sm text-blue-400 hover:text-blue-300 font-medium">View All</Link>
                    </div>
                    {stats.recent.length === 0 ? (
                        <p className="text-slate-500 text-sm">No books currently borrowed.</p>
                    ) : (
                        <div className="space-y-4">
                            {stats.recent.map(iss => (
                                <div key={iss.id} className="flex justify-between items-center p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
                                    <div>
                                        <p className="font-semibold text-slate-200">{iss.book_title}</p>
                                        <p className="text-xs text-slate-400 mt-1">Issued: {iss.issue_date}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-medium text-slate-400">Due Date</p>
                                        <p className={`font-bold ${iss.is_overdue ? 'text-rose-400' : 'text-emerald-400'}`}>{iss.due_date}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

function DashboardCard({ title, value, icon: Icon, color, bg, border, link }) {
    return (
        <Link to={link || "#"} className={`relative overflow-hidden rounded-2xl p-6 group transition-all duration-300 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:shadow-xl hover:shadow-black/50`}>
            <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
                 <Icon className="w-24 h-24 transform translate-x-4 -translate-y-4" />
            </div>
            <div className="relative z-10">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4 ${bg} ${border} border`}>
                    <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <h3 className="text-slate-400 text-sm font-semibold tracking-wider uppercase">{title}</h3>
                <p className="text-3xl font-black text-slate-100 mt-2">{value}</p>
            </div>
        </Link>
    )
}

export default StudentDashboard;
