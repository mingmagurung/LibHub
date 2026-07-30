import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Home, HelpCircle } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-6">
      <div className="relative">
        <div className="w-24 h-24 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 animate-bounce">
          <HelpCircle className="w-12 h-12" />
        </div>
      </div>

      <div className="space-y-2 max-w-md">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">404 - Shelf Not Found</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          The catalog shelf page you are searching for does not exist or has been relocated to another corridor.
        </p>
      </div>

      <Link
        to="/"
        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all"
      >
        <Home className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
};

export default NotFound;
