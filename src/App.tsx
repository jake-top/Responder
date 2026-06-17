import { useState, useCallback, useMemo } from 'react';
import { useAppStore } from './store/useStore';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import TrainingPage from './pages/training/TrainingPage';
import ExamPage from './pages/exam/ExamPage';
import ProgressPage from './pages/dashboard/ProgressPage';
import MembershipPage from './pages/membership/MembershipPage';
import AdminPage from './pages/admin/AdminPage';
import ProfilePage from './pages/profile/ProfilePage';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/training': 'AI Training Simulator',
  '/exams': 'Practice Exams',
  '/progress': 'Progress & Analytics',
  '/membership': 'Membership',
  '/profile': 'Profile & Settings',
  '/admin': 'Admin Panel',
};

function App() {
  const { isAuthenticated, user, login, register, logout, progress, examResults } = useAppStore();
  const [currentPath, setCurrentPath] = useState('/dashboard');

  const navigate = useCallback((path: string) => {
    setCurrentPath(path);
    window.scrollTo(0, 0);
  }, []);

  const handleLogin = useCallback((email: string, password: string) => {
    login(email, password);
    setCurrentPath('/dashboard');
  }, [login]);

  const handleRegister = useCallback((name: string, email: string, password: string) => {
    register(name, email, password);
    setCurrentPath('/dashboard');
  }, [register]);

  const handleLogout = useCallback(() => {
    logout();
    setCurrentPath('/login');
  }, [logout]);

  const pageTitle = useMemo(() => PAGE_TITLES[currentPath] || 'Dashboard', [currentPath]);

  if (!isAuthenticated) {
    switch (currentPath) {
      case '/register':
        return <RegisterPage onRegister={handleRegister} onNavigate={navigate} />;
      case '/forgot-password':
        return <ForgotPasswordPage onNavigate={navigate} />;
      default:
        return <LoginPage onLogin={handleLogin} onNavigate={navigate} />;
    }
  }

  const renderPage = () => {
    switch (currentPath) {
      case '/training':
        return <TrainingPage onNavigate={navigate} />;
      case '/exams':
        return <ExamPage onNavigate={navigate} />;
      case '/progress':
        return <ProgressPage progress={progress} examResults={examResults} onNavigate={navigate} />;
      case '/membership':
        return <MembershipPage currentPlan={user?.plan || 'free'} onNavigate={navigate} />;
      case '/admin':
        return <AdminPage onNavigate={navigate} />;
      case '/profile':
        return user ? <ProfilePage user={user} onNavigate={navigate} /> : null;
      default:
        return (
          <DashboardPage
            userName={user?.name || 'User'}
            progress={progress}
            recentResults={examResults}
            onNavigate={navigate}
          />
        );
    }
  };

  return (
    <AppLayout
      currentPath={currentPath}
      pageTitle={pageTitle}
      onNavigate={navigate}
      onLogout={handleLogout}
      userName={user?.name || 'User'}
      isAdmin={user?.role === 'admin'}
    >
      {renderPage()}
    </AppLayout>
  );
}

export default App;
