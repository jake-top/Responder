import React, { ReactNode } from 'react';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-gray-800 text-gray-300 border border-gray-700',
  success: 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60',
  warning: 'bg-amber-950/60 text-amber-400 border border-amber-800/60',
  danger:  'bg-red-950/60 text-red-400 border border-red-800/60',
  info:    'bg-sky-950/60 text-sky-400 border border-sky-800/60',
};

const dotVariantClasses: Record<BadgeVariant, string> = {
  default: 'bg-gray-400',
  success: 'bg-emerald-400',
  warning: 'bg-amber-400',
  danger:  'bg-red-400',
  info:    'bg-sky-400',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'text-xs px-2 py-0.5 gap-1',
  md: 'text-sm px-2.5 py-1 gap-1.5',
};

const dotSizeClasses: Record<BadgeSize, string> = {
  sm: 'w-1.5 h-1.5',
  md: 'w-2 h-2',
};

export function Badge({
  variant = 'default',
  size = 'md',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center font-medium rounded-full',
        variantClasses[variant],
        sizeClasses[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        className={[
          'rounded-full shrink-0',
          dotVariantClasses[variant],
          dotSizeClasses[size],
        ].join(' ')}
        aria-hidden="true"
      />
      {children}
    </span>
  );
}

export default Badge;
