import React from 'react';
import { BookOpen } from 'lucide-react';

export const LoadingSpinner = ({ label = "Loading data..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-slate-400 gap-3 min-h-[300px]">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
        <BookOpen className="w-5 h-5 text-indigo-400 absolute inset-0 m-auto" />
      </div>
      <p className="text-sm font-medium tracking-wide">{label}</p>
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 5 }) => {
  return (
    <div className="w-full animate-pulse space-y-4">
      <div className="h-10 bg-slate-800/60 rounded-xl w-full" />
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 items-center">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="h-8 bg-slate-800/40 rounded-lg flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
};
