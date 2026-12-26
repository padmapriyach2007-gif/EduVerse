import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { authService } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function evaluateStrength(password) {
  if (!password) return { score: 0, label: 'Enter at least 8 characters', tone: '' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak — add uppercase, lowercase, and numbers', tone: 'weak' };
  if (score === 2) return { score: 2, label: 'Fair — add a number or symbol', tone: 'fair' };
  if (score === 3) return { score: 3, label: 'Good — strong enough', tone: 'good' };
  return { score: 4, label: 'Strong password', tone: 'strong' };
}

export function SignupForm({ onSuccess, onError, onSwitchToLogin, disabled }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => evaluateStrength(password), [password]);
  const isBusy = submitting || disabled;

  const validate = () => {
    const errors = {};
    if (fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    } else if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
      errors.password = 'Include uppercase, lowercase, and at least one number.';
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptTerms) {
      errors.acceptTerms = 'Please accept the Terms and Conditions.';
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
      const data = await authService.signup({
        fullName,
        email,
        password,
        confirmPassword,
        acceptTerms,
      });
      onSuccess(data.user, data.message || 'Account created successfully.');
    } catch (err) {
      onError(err.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      id="panel-signup"
      role="tabpanel"
      aria-labelledby="tab-signup"
      className="auth-form"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="auth-field">
        <label className="auth-label" htmlFor="signup-name">
          Full Name
        </label>
        <input
          id="signup-name"
          type="text"
          autoComplete="name"
          placeholder="Alex Mercer"
          value={fullName}
          disabled={isBusy}
          onChange={(e) => setFullName(e.target.value)}
          className={`auth-input ${fieldErrors.fullName ? 'auth-input--error' : ''}`}
          aria-invalid={Boolean(fieldErrors.fullName)}
        />
        {fieldErrors.fullName && <span className="auth-field-error">{fieldErrors.fullName}</span>}
      </div>

      <div className="auth-field">
        <label className="auth-label" htmlFor="signup-email">
          Email Address
        </label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          placeholder="alex@eduverse.io"
          value={email}
          disabled={isBusy}
          onChange={(e) => setEmail(e.target.value)}
          className={`auth-input ${fieldErrors.email ? 'auth-input--error' : ''}`}
          aria-invalid={Boolean(fieldErrors.email)}
        />
        {fieldErrors.email && <span className="auth-field-error">{fieldErrors.email}</span>}
      </div>

      <div className="auth-field">
        <label className="auth-label" htmlFor="signup-password">
          Password
        </label>
        <div className="auth-input-wrap">
          <input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a strong password"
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

        <div className="strength-meter" aria-live="polite">
          <div className="strength-bars">
            {[1, 2, 3, 4].map((bar) => (
              <span
                key={bar}
                className={`strength-bar ${
                  strength.score >= bar && strength.tone ? `strength-bar--${strength.tone}` : ''
                }`}
              />
            ))}
          </div>
          <span className="strength-label">{strength.label}</span>
        </div>
        {fieldErrors.password && <span className="auth-field-error">{fieldErrors.password}</span>}
      </div>

      <div className="auth-field">
        <label className="auth-label" htmlFor="signup-confirm">
          Confirm Password
        </label>
        <div className="auth-input-wrap">
          <input
            id="signup-confirm"
            type={showConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={confirmPassword}
            disabled={isBusy}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`auth-input auth-input--with-toggle ${
              fieldErrors.confirmPassword ? 'auth-input--error' : ''
            }`}
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
          />
          <button
            type="button"
            className="auth-eye-btn"
            onClick={() => setShowConfirm((prev) => !prev)}
            aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
            aria-pressed={showConfirm}
          >
            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {fieldErrors.confirmPassword && (
          <span className="auth-field-error">{fieldErrors.confirmPassword}</span>
        )}
      </div>

      <div className="auth-field">
        <label className="auth-checkbox-row" htmlFor="signup-terms">
          <input
            id="signup-terms"
            type="checkbox"
            className="auth-checkbox"
            checked={acceptTerms}
            disabled={isBusy}
            onChange={(e) => setAcceptTerms(e.target.checked)}
          />
          <span className="auth-checkbox-muted">
            I agree to Eduverse&apos;s Terms and Conditions and Privacy Policy.
          </span>
        </label>
        {fieldErrors.acceptTerms && (
          <span className="auth-field-error">{fieldErrors.acceptTerms}</span>
        )}
      </div>

      <button type="submit" className="auth-submit-btn" disabled={isBusy}>
        {submitting ? (
          <>
            <Loader2 size={18} className="spin" />
            <span>Creating Account...</span>
          </>
        ) : (
          <span>Create Account</span>
        )}
      </button>

      <p className="auth-switch-text">
        Already have an account?{' '}
        <button type="button" className="auth-switch-btn" onClick={onSwitchToLogin}>
          Sign in to Login
        </button>
      </p>
    </form>
  );
}
