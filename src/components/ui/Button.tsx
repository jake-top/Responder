import React, { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-red-600 hover:bg-red-500 active:bg-red-700 text-white border border-red-600 hover:border-red-500 shadow-lg shadow-red-900/30 hover:shadow-red-800/40',
  secondary:
    'bg-gray-800 hover:bg-gray-700 active:bg-gray-900 text-gray-100 border border-gray-700 hover:border-gray-600',
  outline:
    'bg-transparent hover:bg-red-600/10 active:bg-red-600/20 text-red-500 border border-red-600 hover:border-red-500',
  ghost:
    'bg-transparent hover:bg-gray-800 active:bg-gray-900 text-gray-300 hover:text-white border border-transparent',
  danger:
    'bg-red-900/40 hover:bg-red-900/60 active:bg-red-900/80 text-red-400 hover:text-red-300 border border-red-800 hover:border-red-700',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2.5',
};

const iconSizeClasses: Record<ButtonSize, string> = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

function Spinner({ size }: { size: ButtonSize }) {
  return (
    <svg
      className={`animate-spin shrink-0 ${iconSizeClasses[size]}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      {...rest}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center font-medium rounded-lg',
        'transition-all duration-150 ease-in-out',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
        'select-none cursor-pointer',
        variantClasses[variant],
        sizeClasses[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {loading ? (
        <Spinner size={size} />
      ) : icon ? (
        <span className={`shrink-0 ${iconSizeClasses[size]} flex items-center justify-center`}>
          {icon}
        </span>
      ) : null}
      {children && <span>{children}</span>}
    </button>
  );
}

export default Button;
