import React, { useState, useCallback, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

interface AppLayoutProps {
  children: React.ReactNode;
  currentPath: string;
  pageTitle: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  userName: string;
  isAdmin: boolean;
}

const DESKTOP_BREAKPOINT = 1024; // px — matches Tailwind's `lg`

function getInitialSidebarState(): boolean {
  // On desktop: start expanded. On mobile: start closed.
  if (typeof window !== 'undefined') {
    return window.innerWidth >= DESKTOP_BREAKPOINT;
  }
  return true;
}

const AppLayout = React.memo<AppLayoutProps>(({
  children,
  currentPath,
  pageTitle,
  onNavigate,
  onLogout,
  userName,
  isAdmin,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(getInitialSidebarState);

  // When viewport crosses the lg breakpoint, automatically adjust sidebar state
  useEffect(() => {
    let prevIsDesktop = window.innerWidth >= DESKTOP_BREAKPOINT;

    const handleResize = () => {
      const isDesktop = window.innerWidth >= DESKTOP_BREAKPOINT;
      if (isDesktop !== prevIsDesktop) {
        prevIsDesktop = isDesktop;
        // Moving to desktop: open sidebar; moving to mobile: close it
        setSidebarOpen(isDesktop);
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleToggle = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const handleNavigate = useCallback(
    (path: string) => {
      onNavigate(path);
    },
    [onNavigate],
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-950 text-white">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={handleToggle}
        onLogout={onLogout}
        isAdmin={isAdmin}
        currentPath={currentPath}
        onNavigate={handleNavigate}
      />

      {/* Main column: header + scrollable content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Header
          title={pageTitle}
          onMenuToggle={handleToggle}
          userName={userName}
          isSidebarOpen={sidebarOpen}
          onLogout={onLogout}
          onNavigate={handleNavigate}
        />

        {/* Scrollable page content */}
        <main
          id="main-content"
          className="flex-1 overflow-y-auto overflow-x-hidden"
          tabIndex={-1}
          aria-label="Page content"
        >
          <div className="min-h-full px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
});

AppLayout.displayName = 'AppLayout';

export default AppLayout;
