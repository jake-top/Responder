import React, { ReactNode } from 'react';

interface StatChange {
  value: number;
  positive: boolean;
}

interface StatCardProps {
  icon: ReactNode;
  title: string;
  value: string | number;
  change?: StatChange;
  className?: string;
}

export function StatCard({ icon, title, value, change, className = '' }: StatCardProps) {
  return (
    <div
      className={[
        'relative overflow-hidden rounded-xl border border-gray-800',
        'bg-gradient-to-br from-gray-900 via-gray-900/95 to-gray-950',
        'p-5 transition-all duration-200 ease-in-out group',
        'hover:-translate-y-1 hover:shadow-xl hover:shadow-black/50 hover:border-gray-700',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Subtle top-left glow accent */}
      <div
        className="absolute -top-6 -left-6 w-24 h-24 rounded-full bg-red-600/10 blur-2xl pointer-events-none group-hover:bg-red-600/15 transition-colors duration-300"
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-4">
        {/* Icon */}
        <div
          className={[
            'flex items-center justify-center w-11 h-11 rounded-xl shrink-0',
            'bg-red-600/15 text-red-500 border border-red-900/50',
            'transition-colors duration-200 group-hover:bg-red-600/20',
          ].join(' ')}
          aria-hidden="true"
        >
          <span className="w-5 h-5 flex items-center justify-center">{icon}</span>
        </div>

        {/* Change indicator */}
        {change !== undefined && (
          <div
            className={[
              'flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border',
              change.positive
                ? 'text-emerald-400 bg-emerald-950/50 border-emerald-900/60'
                : 'text-red-400 bg-red-950/50 border-red-900/60',
            ].join(' ')}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`w-3 h-3 ${change.positive ? '' : 'rotate-180'}`}
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04L10.75 5.612V16.25A.75.75 0 0110 17z"
                clipRule="evenodd"
              />
            </svg>
            <span>{Math.abs(change.value)}%</span>
          </div>
        )}
      </div>

      <div className="relative mt-4">
        <p className="text-sm text-gray-400 font-medium">{title}</p>
        <p className="mt-1 text-3xl font-bold text-white tracking-tight tabular-nums">
          {value}
        </p>
      </div>
    </div>
  );
}

export default StatCard;
