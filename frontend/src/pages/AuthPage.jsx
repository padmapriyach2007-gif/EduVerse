import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { AuthTabs } from '../components/AuthTabs';
import { LoginForm } from '../components/LoginForm';
import { SignupForm } from '../components/SignupForm';
import { SocialLogin } from '../components/SocialLogin';

export function AuthPage({ onAuthenticated }) {
  const [activeTab, setActiveTab] = useState('login');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [redirecting, setRedirecting] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const oauthErr = searchParams.get('oauth_error');
    if (oauthErr) {
      setErrorMsg(`OAuth sign-in error: ${oauthErr.replace(/_/g, ' ')}.`);
    }
  }, [searchParams]);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSuccess = (user, message) => {
    setErrorMsg(null);
    setSuccessMsg(message);
    setRedirecting(true);
    onAuthenticated(user);
    setTimeout(() => {
      navigate('/dashboard', { replace: true });
    }, 350);
  };

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <header className="auth-brand">
          <h1 className="auth-brand-title">Eduverse</h1>
          <p className="auth-brand-tagline">LEARN. PLAY. PRACTICE. EVOLVE.</p>
        </header>

        <AuthTabs activeTab={activeTab} onChange={handleTabChange} />

        <section className="auth-card" aria-label="Authentication form">
          {errorMsg && (
            <div className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="auth-alert auth-alert--success" role="status">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === 'login' ? (
            <LoginForm
              onSuccess={handleSuccess}
              onError={setErrorMsg}
              disabled={redirecting}
            />
          ) : (
            <SignupForm
              onSuccess={handleSuccess}
              onError={setErrorMsg}
              onSwitchToLogin={() => handleTabChange('login')}
              disabled={redirecting}
            />
          )}
        </section>

        <SocialLogin onError={setErrorMsg} disabled={redirecting} />
      </div>
    </main>
  );
}
