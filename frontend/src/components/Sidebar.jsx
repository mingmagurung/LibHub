import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Book,
  Users,
  BookUp,
  BookDown,
  BarChart3,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Books Catalog', path: '/books', icon: Book },
  { name: 'Members Directory', path: '/members', icon: Users },
  { name: 'Borrow Requests', path: '/requests', icon: BookUp },
  { name: 'Active Issues', path: '/issue', icon: BookDown },
  { name: 'Fines', path: '/fines', icon: Book },
  { name: 'Purchases', path: '/purchases', icon: Users },
  { name: 'Reports & Analytics', path: '/reports', icon: BarChart3 },
];

const Sidebar = () => {
  const { logout } = useAuth();

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-slate-900 border-r border-slate-800/80 min-h-[calc(100vh-65px)] p-4 justify-between">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3">
            Main Menu
          </p>
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
