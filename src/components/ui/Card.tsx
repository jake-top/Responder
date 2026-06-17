import React, { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  hoverable?: boolean;
}

interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}

export function Card({ children, className = '', onClick, hoverable = false, ...rest }: CardProps) {
  const isInteractive = hoverable || Boolean(onClick);

  return (
    <div
      {...rest}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
              }
            }
          : undefined
      }
      className={[
        'bg-gray-900/50 border border-gray-800 rounded-xl backdrop-blur-sm',
        'transition-all duration-200 ease-in-out',
        isInteractive &&
          'hover:bg-gray-900/70 hover:border-gray-700 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40 cursor-pointer',
        onClick && 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...rest }: CardSectionProps) {
  return (
    <div
      {...rest}
      className={[
        'px-5 py-4 border-b border-gray-800/80 flex items-center gap-3',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}

export function CardContent({ children, className = '', ...rest }: CardSectionProps) {
  return (
    <div
      {...rest}
      className={['px-5 py-4', className].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...rest }: CardSectionProps) {
  return (
    <div
      {...rest}
      className={[
        'px-5 py-3 border-t border-gray-800/80 flex items-center gap-3',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}

export default Card;
