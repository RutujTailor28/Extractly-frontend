"use client";

import React from 'react';

export const SkeletonLoader: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-8 bg-slate-100 dark:bg-slate-800/60 rounded-md w-full mb-4" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-3 border-b border-slate-100 dark:border-slate-800/40">
          <div className="w-5 h-5 bg-slate-200 dark:bg-slate-800 rounded-sm" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-sm w-48" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-sm w-32 ml-auto" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-sm w-20" />
          <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-24" />
        </div>
      ))}
    </div>
  );
};
