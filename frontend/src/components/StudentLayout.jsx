import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, LogOut, LayoutDashboard, Search, Hand, Clock, X, Menu, CreditCard, ShoppingBag } from 'lucide-react';
import NotificationBell from './NotificationBell';

const StudentLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/student/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { name: 'Browse Books', path: '/student/catalog', icon: Search },
    { name: 'My Requests', path: '/student/requests', icon: Hand },
    { name: 'Borrowed Books', path: '/student/borrowed', icon: Clock },
    { name: 'Fines', path: '/student/fines', icon: CreditCard },
    { name: 'Purchases', path: '/student/purchases', icon: ShoppingBag },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Mobile Navbar */}
      <header className="lg:hidden sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 h-16 flex items-center justify-between">
        <Link to="/student/dashboard" className="flex items-center gap-2 group">
            <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 via-blue-500 to-cyan-500 shadow-md shadow-blue-500/30">
                <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
                LibHub Student
            </span>
        </Link>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 -mr-2 text-slate-400 hover:text-white">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Main container */}
      <div className="flex flex-1 relative">
        <aside className="w-64 border-r border-slate-800/80 bg-slate-950 flex-col hidden lg:flex relative z-10 before:absolute before:inset-0 before:bg-gradient-to-br before:from-blue-600/5 before:to-transparent before:-z-10 shadow-2xl">
            <div className="p-6 pb-2">
                <Link to="/student/dashboard" className="flex items-center gap-3 pr-2 group">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-blue-500 to-cyan-500 shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-shadow">
                        <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
                        LibHub
                    </span>
                </Link>
                <div className="mt-6 px-1">
                   <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3">Student Menu</p>
                </div>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1 custom-scrollbar">
                {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                            location.pathname === item.path 
                                ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-inner' 
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                        }`}
                    >
                        <item.icon className="w-4 h-4" />
                        {item.name}
                    </Link>
                ))}
            </nav>
            <div className="p-4 mt-auto border-t border-slate-800/80 space-y-2">
                <div className="flex items-center gap-2 px-3 py-2">
                    <NotificationBell />
                    <span className="text-xs text-slate-500 font-medium">Notifications</span>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors border border-transparent hover:border-rose-500/20"
                >
                    <LogOut className="w-4 h-4" /> Sign Out
                </button>
            </div>
        </aside>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
            <div className="fixed inset-0 bg-slate-950/80 z-50 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
                <aside className="w-64 h-full bg-slate-900 border-r border-slate-800 flex flex-col shadow-2xl pt-4 shadow-blue-900/10" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-between px-6 pb-2">
                        <span className="font-extrabold text-xl text-blue-400">Menu</span>
                        <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400"><X /></button>
                    </div>
                    <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
                        {navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all ${
                                    location.pathname === item.path 
                                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-inner' 
                                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                                }`}
                            >
                                <item.icon className="w-4 h-4" />
                                {item.name}
                            </Link>
                        ))}
                    </nav>
                    <div className="p-4 mt-auto border-t border-slate-800">
                        <button onClick={handleLogout} className="flex w-full items-center justify-center gap-3 px-4 py-3 bg-red-500/10 text-rose-400 rounded-xl font-medium border border-rose-500/20 hover:bg-red-500/20"><LogOut className="w-4 h-4" /> Sign Out</button>
                    </div>
                </aside>
            </div>
        )}

        <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
