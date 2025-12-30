import React, { useState, useEffect } from 'react';
import { ViewState } from './types';
import { Navigation } from './components/Navigation';
import { LandingPage } from './pages/LandingPage';
import { DoctorDashboard } from './pages/DoctorDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { PatientDashboard } from './pages/PatientDashboard';
import { LoginPage } from './pages/LoginPage';
import { ToastProvider } from './components/Toast';

export type UserRole = 'patient' | 'doctor' | 'admin' | null;

// Page transition wrapper
const PageTransition: React.FC<{ children: React.ReactNode; viewKey: string }> = ({ children, viewKey }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(false);
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, [viewKey]);

  return (
    <div
      className={`transition-all duration-300 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
    >
      {children}
    </div>
  );
};

function App() {
  const [currentView, setCurrentView] = useState<ViewState>('landing');
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [pendingRole, setPendingRole] = useState<UserRole>(null);

  // Handle login with role
  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    if (role === 'doctor') setCurrentView('doctor');
    else if (role === 'admin') setCurrentView('admin');
    else if (role === 'patient') setCurrentView('patient');
  };

  // Handle logout
  const handleLogout = () => {
    setUserRole(null);
    setCurrentView('landing');
  };

  // Handle navigation from landing page to login
  const handleNavigateToLogin = (role: UserRole) => {
    setPendingRole(role);
    setCurrentView('login');
  };

  // Custom setView for landing page navigation
  const handleLandingSetView = (view: ViewState) => {
    if (view === 'doctor' || view === 'admin' || view === 'patient') {
      handleNavigateToLogin(view as UserRole);
    } else {
      setCurrentView(view);
    }
  };

  // Determine navigation visibility
  // Show navbar on: landing page (when not logged in) and dashboards (when logged in)
  const showNavigation = currentView === 'landing' || (userRole !== null && currentView !== 'login');

  // Page component mapping
  const renderPage = () => {
    switch (currentView) {
      case 'login':
        return <LoginPage
          preSelectedRole={pendingRole}
          onLogin={handleLogin}
          onBack={() => setCurrentView('landing')}
        />;
      case 'landing':
        return <LandingPage setView={handleLandingSetView} />;
      case 'doctor':
        return userRole === 'doctor' ? <DoctorDashboard /> : null;
      case 'admin':
        return userRole === 'admin' ? <AdminDashboard /> : null;
      case 'patient':
        return userRole === 'patient' ? <PatientDashboard /> : null;
      default:
        return <LandingPage setView={handleLandingSetView} />;
    }
  };

  return (
    <ToastProvider>
      <div className="min-h-screen bg-slate-50">
        {showNavigation && (
          <Navigation
            currentView={currentView}
            setView={handleLandingSetView}
            userRole={userRole}
            onLogout={handleLogout}
          />
        )}

        <main>
          <PageTransition viewKey={currentView}>
            {renderPage()}
          </PageTransition>
        </main>
      </div>
    </ToastProvider>
  );
}

export default App;