import React, { ReactNode, useRef, KeyboardEvent } from 'react';

interface Tab {
  id: string;
  label: string;
  icon?: ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, className = '' }: TabsProps) {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentId: string) => {
    const ids = tabs.map((t) => t.id);
    const currentIndex = ids.indexOf(currentId);

    let nextIndex: number | null = null;

    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % ids.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + ids.length) % ids.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = ids.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const nextId = ids[nextIndex];
      onChange(nextId);
      tabRefs.current[nextId]?.focus();
    }
  };

  return (
    <div
      className={['relative', className].filter(Boolean).join(' ')}
      role="tablist"
      aria-orientation="horizontal"
    >
      {/* Bottom border track */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px bg-gray-800"
        aria-hidden="true"
      />

      <div className="flex items-end gap-1">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, tab.id)}
              className={[
                'relative flex items-center gap-2 px-4 py-3 text-sm font-medium',
                'transition-colors duration-150 ease-in-out',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-inset',
                'rounded-t-lg select-none',
                isActive
                  ? 'text-red-500'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/40',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {tab.icon && (
                <span
                  className={[
                    'w-4 h-4 flex items-center justify-center shrink-0 transition-colors duration-150',
                    isActive ? 'text-red-500' : 'text-gray-500 group-hover:text-gray-300',
                  ].join(' ')}
                  aria-hidden="true"
                >
                  {tab.icon}
                </span>
              )}

              <span>{tab.label}</span>

              {/* Active underline indicator */}
              {isActive && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-red-500"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default Tabs;
