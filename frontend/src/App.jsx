import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { LogOut, Sparkles } from 'lucide-react';
import { AuthPage } from './pages/AuthPage';
import { authService } from './services/authService';
import './styles/auth.css';

function DashboardPage({ user, onLogout }) {
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await authService.logout();
    } finally {
      onLogout();
      navigate('/auth', { replace: true });
    }
  };

  return (
    <main className="dashboard-shell">
      <section className="dashboard-card">
        <div className="dashboard-header">
          <div>
            <h1 className="auth-brand-title" style={{ fontSize: '2rem', textAlign: 'left' }}>
              Welcome, {user.full_name}
            </h1>
            <p className="auth-checkbox-muted" style={{ margin: '0.25rem 0 0' }}>
              Signed in as {user.email} ({user.auth_provider})
            </p>
          </div>
          <button
            type="button"
            className="social-btn"
            onClick={handleLogout}
            disabled={signingOut}
          >
            <LogOut size={16} />
            <span>{signingOut ? 'Signing out...' : 'Logout'}</span>
          </button>
        </div>

        <div className="dashboard-stats">
          <div className="dashboard-stat">
            <div className="dashboard-stat-label">Total XP</div>
            <div className="dashboard-stat-value">{user.xp} XP</div>
          </div>
          <div className="dashboard-stat">
            <div className="dashboard-stat-label">Learning Streak</div>
            <div className="dashboard-stat-value">{user.streak} Days</div>
          </div>
          <div className="dashboard-stat">
            <div className="dashboard-stat-label">Status</div>
            <div className="dashboard-stat-value" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Sparkles size={16} /> Active
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    authService
      .getCurrentUser()
      .then((data) => {
        if (active) setUser(data.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (checkingSession) {
    return (
      <main className="auth-page">
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Checking Eduverse session...
        </p>
      </main>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/auth"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthPage onAuthenticated={setUser} />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            user ? (
              <DashboardPage user={user} onLogout={() => setUser(null)} />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="*"
          element={<Navigate to={user ? '/dashboard' : '/auth'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
