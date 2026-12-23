import React from 'react';

export function ProductCardSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card-surface overflow-hidden animate-pulse">
          <div className="h-56 bg-slate-200/70" />
          <div className="p-5 space-y-3">
            <div className="h-5 w-3/4 rounded-md bg-slate-200" />
            <div className="h-3.5 w-full rounded bg-slate-100" />
            <div className="h-3.5 w-5/6 rounded bg-slate-100" />
            <div className="flex gap-2 pt-2">
              <div className="h-6 w-12 rounded-md bg-slate-100" />
              <div className="h-6 w-12 rounded-md bg-slate-100" />
            </div>
            <div className="pt-3">
              <div className="h-10 w-full rounded-xl bg-slate-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="divide-y divide-[#E2E8F0] animate-pulse">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="h-10 w-10 rounded-lg bg-slate-200 shrink-0" />
            <div className="space-y-2 flex-1 max-w-xs">
              <div className="h-4 w-2/3 rounded bg-slate-200" />
              <div className="h-3 w-1/2 rounded bg-slate-100" />
            </div>
          </div>
          <div className="h-4 w-24 rounded bg-slate-100 hidden sm:block" />
          <div className="h-6 w-20 rounded-full bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
