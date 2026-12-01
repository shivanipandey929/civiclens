import React from 'react';

export const FullScreenAppSkeleton = () => (
  <div className="min-h-screen bg-[#F6F6F6] dark:bg-[#000000] flex animate-pulse">
    {/* Sidebar skeleton */}
    <aside className="hidden md:flex w-[264px] shrink-0 bg-white dark:bg-[#141414] border-r border-[#E2E2E2] dark:border-[#222222] flex-col p-4 space-y-5">
      <div className="flex items-center gap-2.5 px-1 pt-1">
        <div className="w-8 h-8 rounded-[8px] bg-[#E2E2E2] dark:bg-[#262626]" />
        <div className="h-4 w-28 rounded bg-[#E2E2E2] dark:bg-[#262626]" />
      </div>
      <div className="h-11 w-full rounded-[8px] bg-[#E2E2E2] dark:bg-[#262626]" />
      <div className="space-y-2 pt-2">
        <div className="h-3 w-20 rounded bg-[#EEEEEE] dark:bg-[#222222] mb-3" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-10 w-full rounded-[8px] bg-[#F3F3F3] dark:bg-[#1C1C1C]" />
        ))}
      </div>
      <div className="mt-auto h-14 w-full rounded-[8px] bg-[#F3F3F3] dark:bg-[#1C1C1C]" />
    </aside>

    {/* Main skeleton */}
    <div className="flex-1 flex flex-col min-w-0">
      <header className="h-16 bg-white dark:bg-[#141414] border-b border-[#E2E2E2] dark:border-[#222222] px-6 flex items-center justify-between">
        <div className="h-4 w-44 rounded bg-[#E2E2E2] dark:bg-[#262626]" />
        <div className="flex items-center gap-3">
          <div className="h-9 w-28 rounded-[8px] bg-[#F3F3F3] dark:bg-[#1C1C1C]" />
          <div className="w-9 h-9 rounded-full bg-[#E2E2E2] dark:bg-[#262626]" />
        </div>
      </header>
      <main className="flex-1 p-6 max-w-[1200px] w-full mx-auto space-y-6">
        <div className="space-y-2">
          <div className="h-7 w-64 rounded bg-[#E2E2E2] dark:bg-[#262626]" />
          <div className="h-4 w-96 max-w-full rounded bg-[#EEEEEE] dark:bg-[#222222]" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-[12px] bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#222222] p-5"
            />
          ))}
        </div>
        <div className="h-72 rounded-[12px] bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#222222]" />
      </main>
    </div>
  </div>
);

export const CardSkeleton = () => (
  <div className="bg-white dark:bg-[#141414] rounded-[12px] border border-[#E2E2E2] dark:border-[#222222] p-4 animate-pulse">
    <div className="h-44 bg-[#F3F3F3] dark:bg-[#1C1C1C] rounded-[8px] mb-4" />
    <div className="h-5 bg-[#E2E2E2] dark:bg-[#262626] rounded w-3/4 mb-2" />
    <div className="h-4 bg-[#F3F3F3] dark:bg-[#1C1C1C] rounded w-full mb-2" />
    <div className="h-4 bg-[#F3F3F3] dark:bg-[#1C1C1C] rounded w-2/3 mb-4" />
    <div className="pt-3 border-t border-[#E2E2E2] dark:border-[#222222] flex items-center justify-between">
      <div className="h-6 w-20 bg-[#F3F3F3] dark:bg-[#1C1C1C] rounded-full" />
      <div className="h-6 w-16 bg-[#F3F3F3] dark:bg-[#1C1C1C] rounded" />
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3 animate-pulse">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="h-16 bg-white dark:bg-[#141414] rounded-[12px] border border-[#E2E2E2] dark:border-[#222222] flex items-center px-4 gap-4"
      >
        <div className="w-10 h-10 bg-[#F3F3F3] dark:bg-[#1C1C1C] rounded-[8px] shrink-0" />
        <div className="flex-1 space-y-1.5">
          <div className="h-4 bg-[#E2E2E2] dark:bg-[#262626] rounded w-1/3" />
          <div className="h-3 bg-[#F3F3F3] dark:bg-[#1C1C1C] rounded w-1/2" />
        </div>
        <div className="h-6 w-24 bg-[#F3F3F3] dark:bg-[#1C1C1C] rounded-full" />
        <div className="h-6 w-16 bg-[#F3F3F3] dark:bg-[#1C1C1C] rounded" />
      </div>
    ))}
  </div>
);

export default CardSkeleton;
