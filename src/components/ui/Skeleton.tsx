import React from 'react';

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-slate-200 dark:bg-slate-800 rounded-md ${className}`} />
);

export const SkeletonCard: React.FC = () => (
  <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3 shadow-sm">
    <div className="flex justify-between items-center">
      <SkeletonBlock className="h-4 w-20" />
      <SkeletonBlock className="h-4 w-12" />
    </div>
    <SkeletonBlock className="h-5 w-3/4" />
    <SkeletonBlock className="h-4 w-1/2" />
    <div className="flex justify-between items-center pt-2">
      <SkeletonBlock className="h-6 w-6 rounded-full" />
      <SkeletonBlock className="h-4 w-16" />
    </div>
  </div>
);

export const SkeletonBoard: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
    {[1, 2, 3, 4].map((col) => (
      <div key={col} className="space-y-4">
        <SkeletonBlock className="h-8 w-full rounded-lg" />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    ))}
  </div>
);

export const SkeletonSpinner: React.FC<{ label?: string }> = ({ label = 'Loading SprintDesk...' }) => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 gap-4">
    <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 dark:border-brand-900 dark:border-t-brand-400 rounded-full animate-spin" />
    <span className="text-sm font-medium animate-pulse">{label}</span>
  </div>
);
