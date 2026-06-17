import React, { useRef, useState, useEffect } from 'react';
import { Menu, X, Bell, ChevronDown, User, LogOut, Settings } from 'lucide-react';

interface HeaderProps {
  title: string;
  onMenuToggle: () => void;
  userName: string;
  isSidebarOpen: boolean;
  onLogout?: () => void;
  onNavigate?: (path: string) => void;
}

const Header = React.memo<HeaderProps>(({
  title,
  onMenuToggle,
  userName,
  isSidebarOpen,
  onLogout,
  onNavigate,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleProfileClick = () => {
    setDropdownOpen(false);
    onNavigate?.('/profile');
  };

  const handleSettingsClick = () => {
    setDropdownOpen(false);
    onNavigate?.('/settings');
  };

  const handleLogoutClick = () => {
    setDropdownOpen(false);
    onLogout?.();
  };

  return (
    <header className="sticky top-0 z-20 flex items-center h-14 px-4 gap-3 bg-gray-950/80 backdrop-blur-md border-b border-gray-800/60 shrink-0">
      {/* Menu toggle */}
      <button
        type="button"
        onClick={onMenuToggle}
        aria-label={isSidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={isSidebarOpen}
        className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-gray-100 hover:bg-gray-800 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-gray-950"
      >
        {isSidebarOpen ? (
          <X size={18} aria-hidden="true" />
        ) : (
          <Menu size={18} aria-hidden="true" />
        )}
      </button>

      {/* Page title */}
      <h1 className="flex-1 text-base font-semibold text-white tracking-tight truncate">
        {title}
      </h1>

      {/* Right side controls */}
      <div className="flex items-center gap-1.5">
        {/* Notification bell */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setDropdownOpen(false);
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-gray-100 hover:bg-gray-800 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-gray-950"
          >
            <Bell size={17} aria-hidden="true" />
            {/* Unread badge */}
            <span
              aria-label="3 unread notifications"
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500 ring-2 ring-gray-950"
            />
          </button>

          {/* Notifications dropdown */}
          {notifOpen && (
            <div
              role="dialog"
              aria-label="Notifications panel"
              className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-gray-800 bg-gray-900 shadow-2xl shadow-black/40 overflow-hidden animate-fade-in"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
                <span className="text-sm font-semibold text-white">Notifications</span>
                <span className="text-[11px] font-medium text-brand-500 bg-brand-500/10 px-2 py-0.5 rounded-full">
                  3 new
                </span>
              </div>
              <ul className="divide-y divide-gray-800/60 max-h-72 overflow-y-auto">
                {[
                  {
                    id: 1,
                    title: 'Practice exam ready',
                    body: 'Your EMT practice exam is ready to begin.',
                    time: '2m ago',
                    unread: true,
                  },
                  {
                    id: 2,
                    title: 'New training module',
                    body: 'Airway management module has been updated.',
                    time: '1h ago',
                    unread: true,
                  },
                  {
                    id: 3,
                    title: 'Weekly progress report',
                    body: 'Your weekly summary is now available.',
                    time: '1d ago',
                    unread: true,
                  },
                ].map((notif) => (
                  <li key={notif.id}>
                    <button
                      type="button"
                      className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-gray-800/50 transition-colors"
                      onClick={() => setNotifOpen(false)}
                    >
                      <span
                        className={[
                          'mt-1.5 w-2 h-2 rounded-full shrink-0',
                          notif.unread ? 'bg-brand-500' : 'bg-transparent',
                        ].join(' ')}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-100 truncate">{notif.title}</p>
                        <p className="text-xs text-gray-500 truncate mt-0.5">{notif.body}</p>
                        <p className="text-[11px] text-gray-600 mt-1">{notif.time}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="px-4 py-2.5 border-t border-gray-800">
                <button
                  type="button"
                  className="text-xs text-brand-500 hover:text-brand-400 font-medium transition-colors"
                  onClick={() => setNotifOpen(false)}
                >
                  Mark all as read
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User avatar / name dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setDropdownOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="User menu"
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-gray-950"
          >
            {/* Avatar */}
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-brand-600 text-white text-xs font-bold shrink-0 select-none">
              {initials}
            </span>
            <span className="hidden sm:block max-w-[120px] truncate font-medium text-sm">
              {userName}
            </span>
            <ChevronDown
              size={14}
              className={[
                'hidden sm:block text-gray-500 transition-transform duration-200',
                dropdownOpen ? 'rotate-180' : '',
              ].join(' ')}
              aria-hidden="true"
            />
          </button>

          {/* User dropdown */}
          {dropdownOpen && (
            <div
              role="menu"
              aria-label="User menu"
              className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-gray-800 bg-gray-900 shadow-2xl shadow-black/40 overflow-hidden animate-fade-in"
            >
              {/* User info header */}
              <div className="px-4 py-3 border-b border-gray-800">
                <p className="text-sm font-semibold text-white truncate">{userName}</p>
                <p className="text-xs text-gray-500 mt-0.5">Student account</p>
              </div>

              {/* Menu items */}
              <div className="py-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleProfileClick}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                >
                  <User size={15} className="text-gray-500" aria-hidden="true" />
                  Profile
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSettingsClick}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                >
                  <Settings size={15} className="text-gray-500" aria-hidden="true" />
                  Settings
                </button>
              </div>

              <div className="border-t border-gray-800 py-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogoutClick}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-brand-400 hover:bg-red-950/40 hover:text-brand-300 transition-colors"
                >
                  <LogOut size={15} aria-hidden="true" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
});

Header.displayName = 'Header';

export default Header;
