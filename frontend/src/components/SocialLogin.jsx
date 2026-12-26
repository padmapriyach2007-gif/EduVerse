import React, { useState } from 'react';
import { Chrome, Github, Loader2 } from 'lucide-react';
import { authService } from '../services/authService';

export function SocialLogin({ onError, disabled }) {
  const [loadingProvider, setLoadingProvider] = useState(null);

  const handleOAuth = async (provider) => {
    if (disabled || loadingProvider) return;
    onError(null);
    setLoadingProvider(provider);
    try {
      const data = await authService.startOAuth(provider);
      if (data.authorization_url) {
        window.location.assign(data.authorization_url);
      } else {
        throw new Error(`OAuth authorization URL missing for ${provider}.`);
      }
    } catch (err) {
      onError(err.message);
      setLoadingProvider(null);
    }
  };

  return (
    <div className="social-grid">
      <button
        type="button"
        className="social-btn"
        disabled={disabled || Boolean(loadingProvider)}
        onClick={() => handleOAuth('google')}
      >
        {loadingProvider === 'google' ? (
          <Loader2 size={17} className="spin" />
        ) : (
          <Chrome size={17} aria-hidden="true" />
        )}
        <span>Continue with Google</span>
      </button>

      <button
        type="button"
        className="social-btn"
        disabled={disabled || Boolean(loadingProvider)}
        onClick={() => handleOAuth('github')}
      >
        {loadingProvider === 'github' ? (
          <Loader2 size={17} className="spin" />
        ) : (
          <Github size={17} aria-hidden="true" />
        )}
        <span>Continue with GitHub</span>
      </button>
    </div>
  );
}
