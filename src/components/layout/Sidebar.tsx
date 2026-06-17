import React, { useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Brain,
  ClipboardCheck,
  TrendingUp,
  CreditCard,
  User,
  Shield,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'AI Training', path: '/training', icon: Brain },
  { label: 'Practice Exams', path: '/exams', icon: ClipboardCheck },
  { label: 'Progress', path: '/progress', icon: TrendingUp },
  { label: 'Membership', path: '/membership', icon: CreditCard },
  { label: 'Profile', path: '/profile', icon: User },
];

const ADMIN_ITEMS: NavItem[] = [
  { label: 'Admin Panel', path: '/admin', icon: Shield },
];

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onLogout: () => void;
  isAdmin: boolean;
  currentPath: string;
  onNavigate: (path: string) => void;
}

interface NavLinkItemProps {
  item: NavItem;
  isActive: boolean;
  isCollapsed: boolean;
  onClick: () => void;
}

const NavLinkItem = React.memo<NavLinkItemProps>(({ item, isActive, isCollapsed, onClick }) => {
  const Icon = item.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      title={isCollapsed ? item.label : undefined}
      className={[
        'group relative flex items-center w-full rounded-lg transition-all duration-200 outline-none',
        'focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-gray-950',
        isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2.5',
        isActive
          ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20'
          : 'text-gray-400 hover:bg-gray-800 hover:text-gray-100',
      ].join(' ')}
    >
      <Icon
        size={18}
        className={[
          'shrink-0 transition-colors duration-200',
          isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-300',
        ].join(' ')}
        aria-hidden="true"
      />
      {!isCollapsed && (
        <span className="truncate text-sm font-medium leading-none">{item.label}</span>
      )}
      {isCollapsed && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-gray-800 px-2.5 py-1.5 text-xs font-medium text-gray-100 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 border border-gray-700"
        >
          {item.label}
        </span>
      )}
    </button>
  );
});

NavLinkItem.displayName = 'NavLinkItem';

const Sidebar = React.memo<SidebarProps>(({
  isOpen,
  onToggle,
  onLogout,
  isAdmin,
  currentPath,
  onNavigate,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);

  // Close sidebar on Escape key when mobile overlay is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onToggle();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onToggle]);

  // Derived state: on desktop, "isOpen" controls collapsed vs expanded.
  // On mobile, sidebar is always full-width but slides in/out.
  const isCollapsed = !isOpen;

  const handleNavClick = (path: string) => {
    onNavigate(path);
    // On mobile (<lg), close sidebar after navigation
    if (window.innerWidth < 1024) {
      onToggle();
    }
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        onClick={onToggle}
        className={[
          'fixed inset-0 z-30 bg-gray-950/70 backdrop-blur-sm transition-opacity duration-300 lg:hidden',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        ].join(' ')}
      />

      {/* Sidebar panel */}
      <aside
        aria-label="Main navigation"
        className={[
          'fixed left-0 top-0 z-40 flex h-full flex-col bg-gray-950 border-r border-gray-800 transition-all duration-300 ease-in-out',
          // Mobile: slide in/out; always 260px wide on mobile
          'lg:relative lg:z-auto lg:translate-x-0',
          // Mobile open/close
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          // Desktop collapsed vs expanded width
          isCollapsed
            ? 'lg:w-[60px]'
            : 'lg:w-[260px]',
          // Mobile always 260px when visible
          'w-[260px]',
        ].join(' ')}
      >
        {/* Logo / brand area */}
        <div
          className={[
            'flex items-center border-b border-gray-800 shrink-0',
            isCollapsed ? 'justify-center px-2 py-4' : 'gap-3 px-4 py-4',
          ].join(' ')}
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-600 shrink-0 shadow-lg shadow-brand-600/30">
            <Shield size={16} className="text-white" aria-hidden="true" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="block text-sm font-bold text-white leading-tight truncate">
                First Responder
              </span>
              <span className="block text-xs font-medium text-brand-500 leading-tight truncate">
                Academy
              </span>
            </div>
          )}
          {/* Mobile close button */}
          <button
            type="button"
            onClick={onToggle}
            className="ml-auto flex items-center justify-center w-7 h-7 rounded-md text-gray-500 hover:text-gray-200 hover:bg-gray-800 transition-colors lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={15} />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-2 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <NavLinkItem
              key={item.path}
              item={item}
              isActive={currentPath === item.path || currentPath.startsWith(item.path + '/')}
              isCollapsed={isCollapsed}
              onClick={() => handleNavClick(item.path)}
            />
          ))}

          {/* Admin section */}
          {isAdmin && (
            <>
              <div
                className={[
                  'mt-4 mb-2 pt-4 border-t border-gray-800',
                  isCollapsed ? 'px-1' : 'px-1',
                ].join(' ')}
              >
                {!isCollapsed && (
                  <span className="block px-2 text-[10px] font-semibold uppercase tracking-widest text-gray-600 mb-1">
                    Admin
                  </span>
                )}
                {ADMIN_ITEMS.map((item) => (
                  <NavLinkItem
                    key={item.path}
                    item={item}
                    isActive={currentPath === item.path || currentPath.startsWith(item.path + '/')}
                    isCollapsed={isCollapsed}
                    onClick={() => handleNavClick(item.path)}
                  />
                ))}
              </div>
            </>
          )}
        </nav>

        {/* Bottom area: collapse toggle (desktop) + logout */}
        <div className="shrink-0 border-t border-gray-800 px-2 py-3 space-y-1">
          {/* Logout button */}
          <button
            type="button"
            onClick={onLogout}
            title={isCollapsed ? 'Logout' : undefined}
            className={[
              'group relative flex items-center w-full rounded-lg transition-all duration-200 outline-none',
              'focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-gray-950',
              'text-gray-500 hover:bg-red-950/50 hover:text-brand-400',
              isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2.5',
            ].join(' ')}
          >
            <LogOut size={18} className="shrink-0" aria-hidden="true" />
            {!isCollapsed && (
              <span className="text-sm font-medium leading-none">Logout</span>
            )}
            {isCollapsed && (
              <span
                role="tooltip"
                className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-gray-800 px-2.5 py-1.5 text-xs font-medium text-gray-100 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 border border-gray-700"
              >
                Logout
              </span>
            )}
          </button>

          {/* Desktop collapse/expand toggle */}
          <button
            type="button"
            onClick={onToggle}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={[
              'group hidden lg:flex items-center w-full rounded-lg transition-all duration-200 outline-none',
              'focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-gray-950',
              'text-gray-600 hover:bg-gray-800 hover:text-gray-300',
              isCollapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2',
            ].join(' ')}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight size={15} className="shrink-0" aria-hidden="true" />
            ) : (
              <>
                <ChevronLeft size={15} className="shrink-0" aria-hidden="true" />
                <span className="text-xs font-medium leading-none">Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
});

Sidebar.displayName = 'Sidebar';

export default Sidebar;
