import React from 'react';

export function AuthTabs({ activeTab, onChange }) {
  return (
    <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
      <button
        type="button"
        role="tab"
        id="tab-login"
        aria-selected={activeTab === 'login'}
        aria-controls="panel-login"
        className={`auth-tab ${activeTab === 'login' ? 'auth-tab--active' : ''}`}
        onClick={() => onChange('login')}
      >
        Login
      </button>
      <button
        type="button"
        role="tab"
        id="tab-signup"
        aria-selected={activeTab === 'signup'}
        aria-controls="panel-signup"
        className={`auth-tab ${activeTab === 'signup' ? 'auth-tab--active' : ''}`}
        onClick={() => onChange('signup')}
      >
        Sign Up
      </button>
    </div>
  );
}
