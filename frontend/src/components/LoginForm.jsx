import React, { useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import {
  authService,
  getRememberPreference,
  saveRememberPreference,
} from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm({ onSuccess, onError, disabled }) {
  const initialPref = getRememberPreference();
  const [email, setEmail] = useState(initialPref.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(initialPref.rememberMe);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const isBusy = submitting || disabled;

  const handleRememberChange = (checked) => {
    setRememberMe(checked);
    saveRememberPreference(checked, email);
  };

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isBusy) return;
    onError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      saveRememberPreference(rememberMe, email);
      const data = await authService.login({ email, password, rememberMe });
      onSuccess(data.user, data.message || 'Signed in successfully.');
    } catch (err) {
      onError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      id="panel-login"
      role="tabpanel"
      aria-labelledby="tab-login"
      className="auth-form"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="auth-field">
        <label className="auth-label" htmlFor="login-email">
          Email Address
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="alex@eduverse.io"
          value={email}
          disabled={isBusy}
          onChange={(e) => {
            setEmail(e.target.value);
            if (rememberMe) saveRememberPreference(true, e.target.value);
          }}
          className={`auth-input ${fieldErrors.email ? 'auth-input--error' : ''}`}
          aria-invalid={Boolean(fieldErrors.email)}
        />
        {fieldErrors.email && <span className="auth-field-error">{fieldErrors.email}</span>}
      </div>

      <div className="auth-field">
        <label className="auth-label" htmlFor="login-password">
          Password
        </label>
        <div className="auth-input-wrap">
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••••••"
            value={password}
            disabled={isBusy}
            onChange={(e) => setPassword(e.target.value)}
            className={`auth-input auth-input--with-toggle ${
              fieldErrors.password ? 'auth-input--error' : ''
            }`}
            aria-invalid={Boolean(fieldErrors.password)}
          />
          <button
            type="button"
            className="auth-eye-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {fieldErrors.password && (
          <span className="auth-field-error">{fieldErrors.password}</span>
        )}
      </div>

      <label className="auth-checkbox-row" htmlFor="login-remember">
        <input
          id="login-remember"
          type="checkbox"
          className="auth-checkbox"
          checked={rememberMe}
          disabled={isBusy}
          onChange={(e) => handleRememberChange(e.target.checked)}
        />
        <span>Remember me</span>
      </label>

      <button type="submit" className="auth-submit-btn" disabled={isBusy}>
        {submitting ? (
          <>
            <Loader2 size={18} className="spin" />
            <span>Signing in...</span>
          </>
        ) : (
          <span>Login to Eduverse</span>
        )}
      </button>
    </form>
  );
}
