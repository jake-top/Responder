import React, { InputHTMLAttributes, ReactNode, useId } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
  className?: string;
}

export function Input({
  label,
  error,
  icon,
  className = '',
  id: providedId,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <div className={['flex flex-col gap-1.5', className].filter(Boolean).join(' ')}>
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium text-gray-300 select-none"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-3 flex items-center justify-center text-gray-500 pointer-events-none w-4 h-4">
            {icon}
          </span>
        )}

        <input
          {...rest}
          id={id}
          className={[
            'w-full rounded-lg bg-gray-800 border text-gray-100 placeholder-gray-500',
            'text-sm py-2.5 transition-all duration-150 ease-in-out',
            'focus:outline-none focus:ring-2 focus:ring-offset-0',
            icon ? 'pl-10 pr-3' : 'px-3',
            error
              ? 'border-red-700 focus:border-red-500 focus:ring-red-500/30'
              : 'border-gray-700 hover:border-gray-600 focus:border-red-500 focus:ring-red-500/25',
            rest.disabled && 'opacity-50 cursor-not-allowed',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      </div>

      {error && (
        <p id={`${id}-error`} className="text-xs text-red-400 flex items-center gap-1.5" role="alert">
          <svg
            className="w-3.5 h-3.5 shrink-0"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;
