import React from 'react';

type ProgressColor = 'brand' | 'green' | 'yellow' | 'red';
type ProgressSize = 'sm' | 'md' | 'lg';

interface ProgressBarProps {
  value: number;
  label?: string;
  showPercentage?: boolean;
  color?: ProgressColor;
  size?: ProgressSize;
  className?: string;
}

const trackSizeClasses: Record<ProgressSize, string> = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

const fillColorClasses: Record<ProgressColor, string> = {
  brand:  'bg-red-600',
  green:  'bg-emerald-500',
  yellow: 'bg-amber-500',
  red:    'bg-red-500',
};

const glowColorClasses: Record<ProgressColor, string> = {
  brand:  'shadow-red-700/60',
  green:  'shadow-emerald-600/60',
  yellow: 'shadow-amber-600/60',
  red:    'shadow-red-600/60',
};

const labelColorClasses: Record<ProgressColor, string> = {
  brand:  'text-red-400',
  green:  'text-emerald-400',
  yellow: 'text-amber-400',
  red:    'text-red-400',
};

export function ProgressBar({
  value,
  label,
  showPercentage = false,
  color = 'brand',
  size = 'md',
  className = '',
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const hasHeader = label || showPercentage;

  return (
    <div className={['w-full', className].filter(Boolean).join(' ')}>
      {hasHeader && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-sm font-medium text-gray-300">{label}</span>
          )}
          {showPercentage && (
            <span className={`text-sm font-semibold tabular-nums ${labelColorClasses[color]}`}>
              {clamped}%
            </span>
          )}
        </div>
      )}

      <div
        className={[
          'w-full rounded-full bg-gray-800 overflow-hidden',
          trackSizeClasses[size],
        ].join(' ')}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={[
            'h-full rounded-full transition-all duration-500 ease-out',
            'shadow-sm',
            fillColorClasses[color],
            glowColorClasses[color],
          ].join(' ')}
          style={{ width: `${clamped}%` }}
        >
          {size === 'lg' && clamped > 8 && (
            <div
              className="h-full w-full rounded-full opacity-40"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, transparent 100%)',
              }}
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default ProgressBar;
