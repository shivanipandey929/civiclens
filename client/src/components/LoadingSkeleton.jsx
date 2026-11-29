import React from 'react';

export const CardSkeleton = () => (
  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs animate-pulse">
    <div className="h-44 bg-slate-200 rounded-lg mb-4" />
    <div className="h-5 bg-slate-200 rounded w-3/4 mb-2" />
    <div className="h-4 bg-slate-200 rounded w-full mb-2" />
    <div className="h-4 bg-slate-200 rounded w-2/3 mb-4" />
    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
      <div className="h-6 w-20 bg-slate-200 rounded-full" />
      <div className="h-6 w-16 bg-slate-200 rounded" />
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3 animate-pulse">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="h-16 bg-slate-100 rounded-xl border border-slate-200 flex items-center px-4 gap-4"
      >
        <div className="w-10 h-10 bg-slate-200 rounded-lg shrink-0" />
        <div className="flex-1 space-y-1.5">
          <div className="h-4 bg-slate-200 rounded w-1/3" />
          <div className="h-3 bg-slate-200 rounded w-1/2" />
        </div>
        <div className="h-6 w-24 bg-slate-200 rounded-full" />
        <div className="h-6 w-16 bg-slate-200 rounded" />
      </div>
    ))}
  </div>
);

export default CardSkeleton;
