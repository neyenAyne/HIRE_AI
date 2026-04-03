import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import ToastContainer from '../ui/ToastContainer';
import OnboardingTour from '../ui/OnboardingTour';

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Auto-close sidebar on navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      <div className="app-main">
        <Header onToggleSidebar={() => setSidebarOpen(prev => !prev)} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
      <OnboardingTour />

      <style>{`
        .app-shell {
          display: flex;
          min-height: 100vh;
        }
        .app-main {
          flex: 1;
          margin-left: var(--sidebar-w);
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        .app-content {
          flex: 1;
          padding: 24px;
          overflow-y: auto;
        }
        .sidebar-overlay {
          display: none;
        }
        @media (max-width: 1023px) {
          .app-main {
            margin-left: 0;
          }
          .sidebar-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0, 38, 100, 0.3);
            z-index: 299;
          }
        }
      `}</style>
    </div>
  );
}
