import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  Github,
  Chrome,
  CheckCircle2,
  AlertCircle,
  Zap,
  ShieldCheck,
  Gamepad2,
  Bot,
} from 'lucide-react';
import { EduverseLogo } from './EduverseLogo';
import { api, setStoredToken } from '../lib/api';
import { UserProfile } from '../types';

interface AuthPagesProps {
  onSuccess: (user: UserProfile) => void;
}

export const AuthPages: React.FC<AuthPagesProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError(null);
    setInfoMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'login') {
      if (!password) {
        setError('Please enter your password.');
        return;
      }
      setLoading(true);
      try {
        const res = await api.login(email.trim(), password);
        setStoredToken(res.token);
        onSuccess(res.user);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to sign in.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Signup validation
    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms and Conditions to create an account.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.signup(name.trim(), email.trim(), password);
      setStoredToken(res.token);
      onSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: 'google' | 'github') => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.oauth(provider);
      setStoredToken(res.token);
      onSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OAuth login failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setMode('login');
    setEmail('alex@eduverse.io');
    setPassword('Password123!');
    setError(null);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#080B16] flex items-center justify-center p-4 sm:p-6">
      {/* Ambient futuristic glows */}
      <div className="pointer-events-none absolute -top-40 -left-32 h-96 w-96 rounded-full bg-[#9B7BFF]/20 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-[#56D9EE]/20 blur-[130px]" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 h-72 w-72 rounded-full bg-[#F17BC4]/10 blur-[120px]" />

      <div className="relative z-10 grid w-full max-w-5xl grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Hero Panel */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between glass-card rounded-3xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#9B7BFF]/10 via-transparent to-[#56D9EE]/10 pointer-events-none" />
          <div className="relative z-10">
            <EduverseLogo />
            <h1 className="mt-8 font-display text-3xl font-bold leading-tight text-[#F4F6FF]">
              Master skills in a{' '}
              <span className="neon-gradient-text">gamified universe</span>.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#F4F6FF]/70">
              Combine HD video courses, structured study notes, timed QuizVerse battles,
              educational mini-games, peer skill swaps, and your personal AI Tutor.
            </p>
          </div>

          <div className="relative z-10 space-y-3 my-6">
            {[
              { icon: Gamepad2, title: 'Play-to-Learn Arena', desc: 'Earn XP, streaks & badges from coding puzzles', color: 'text-[#56D9EE]' },
              { icon: Bot, title: '24/7 AI Tutor', desc: 'Instant explanations, code reviews & quizzes', color: 'text-[#9B7BFF]' },
              { icon: ShieldCheck, title: 'Peer Skill Exchange', desc: 'Match with learners & swap real-world skills', color: 'text-[#F17BC4]' },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3.5"
              >
                <item.icon className={`h-5 w-5 shrink-0 mt-0.5 ${item.color}`} />
                <div>
                  <p className="text-sm font-semibold text-[#F4F6FF]">{item.title}</p>
                  <p className="text-xs text-[#F4F6FF]/60">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#F4F6FF]/60">
            <span>Tagline: Learn. Play. Practice. Evolve.</span>
            <span className="rounded-full bg-[#56D9EE]/15 px-2.5 py-1 text-[#56D9EE] font-medium">
              v2.6 Live
            </span>
          </div>
        </div>

        {/* Right Auth Form Panel */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between mb-6">
            <div className="lg:hidden">
              <EduverseLogo />
            </div>
            <div className="flex rounded-xl bg-[#080B16]/80 p-1 border border-white/10 ml-auto">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] text-[#080B16]'
                    : 'text-[#F4F6FF]/70 hover:text-[#F4F6FF]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                  mode === 'signup'
                    ? 'bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] text-[#080B16]'
                    : 'text-[#F4F6FF]/70 hover:text-[#F4F6FF]'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F6FF]">
              {mode === 'login' ? 'Welcome back, Explorer' : 'Create your Eduverse ID'}
            </h2>
            <p className="mt-1 text-sm text-[#F4F6FF]/65">
              {mode === 'login'
                ? 'Sign in to resume your streak, courses, and XP progress.'
                : 'Join thousands of learners leveling up every day.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#F17BC4]/40 bg-[#F17BC4]/10 px-4 py-3 text-sm text-[#F17BC4]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#56D9EE]/40 bg-[#56D9EE]/10 px-4 py-3 text-sm text-[#56D9EE]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#F4F6FF]/80 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7BFF]" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full rounded-xl border border-white/10 bg-[#080B16]/75 pl-10 pr-4 py-2.5 text-sm text-[#F4F6FF] placeholder:text-[#F4F6FF]/35 focus:border-[#56D9EE] focus:outline-none focus:ring-1 focus:ring-[#56D9EE]/50"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#F4F6FF]/80 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7BFF]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@eduverse.io"
                  className="w-full rounded-xl border border-white/10 bg-[#080B16]/75 pl-10 pr-4 py-2.5 text-sm text-[#F4F6FF] placeholder:text-[#F4F6FF]/35 focus:border-[#56D9EE] focus:outline-none focus:ring-1 focus:ring-[#56D9EE]/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#F4F6FF]/80 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7BFF]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-[#080B16]/75 pl-10 pr-11 py-2.5 text-sm text-[#F4F6FF] placeholder:text-[#F4F6FF]/35 focus:border-[#56D9EE] focus:outline-none focus:ring-1 focus:ring-[#56D9EE]/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F4F6FF]/50 hover:text-[#56D9EE]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#F4F6FF]/80 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7BFF]" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/10 bg-[#080B16]/75 pl-10 pr-11 py-2.5 text-sm text-[#F4F6FF] placeholder:text-[#F4F6FF]/35 focus:border-[#56D9EE] focus:outline-none focus:ring-1 focus:ring-[#56D9EE]/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F4F6FF]/50 hover:text-[#56D9EE]"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'login' ? (
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-[#F4F6FF]/75">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-white/20 bg-[#080B16] accent-[#9B7BFF]"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgot(true)}
                  className="text-[#56D9EE] hover:underline font-medium"
                >
                  Forgot password?
                </button>
              </div>
            ) : (
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#F4F6FF]/75">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#080B16] accent-[#9B7BFF]"
                />
                <span>
                  I agree to Eduverse’s{' '}
                  <span className="text-[#56D9EE] underline">Terms & Conditions</span> and{' '}
                  <span className="text-[#56D9EE] underline">Community Guidelines</span>.
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="neon-btn w-full rounded-xl py-3 text-sm font-semibold text-[#080B16] flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Login to Eduverse' : 'Create Account'}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#9B7BFF]/25 bg-[#9B7BFF]/10 px-3.5 py-2 text-xs">
              <span className="text-[#F4F6FF]/80">
                Demo: <code className="text-[#56D9EE]">alex@eduverse.io</code> /{' '}
                <code className="text-[#56D9EE]">Password123!</code>
              </span>
              <button
                type="button"
                onClick={fillDemo}
                className="flex items-center gap-1 rounded-lg bg-[#9B7BFF]/25 px-2.5 py-1 font-semibold text-[#F4F6FF] hover:bg-[#9B7BFF]/40 transition"
              >
                <Zap className="h-3 w-3 text-[#56D9EE]" />
                Auto-fill
              </button>
            </div>
          )}

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-[#F4F6FF]/45">or continue with</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] py-2.5 text-sm font-medium text-[#F4F6FF] hover:border-[#56D9EE]/40 hover:bg-white/[0.06] transition"
            >
              <Chrome className="h-4 w-4 text-[#56D9EE]" />
              Google
            </button>
            <button
              type="button"
              onClick={() => handleOAuth('github')}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] py-2.5 text-sm font-medium text-[#F4F6FF] hover:border-[#9B7BFF]/40 hover:bg-white/[0.06] transition"
            >
              <Github className="h-4 w-4 text-[#9B7BFF]" />
              GitHub
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-[#F4F6FF]/65">
            {mode === 'login' ? (
              <>
                New to Eduverse?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-semibold text-[#56D9EE] hover:underline"
                >
                  Create a new account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-[#56D9EE] hover:underline"
                >
                  Sign in here
                </button>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md rounded-2xl p-6">
            <h3 className="font-display text-lg font-bold text-[#F4F6FF]">Reset your password</h3>
            <p className="mt-1 text-xs text-[#F4F6FF]/65">
              Enter your email address and we’ll send a quantum-secured reset link.
            </p>
            <input
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="alex@eduverse.io"
              className="mt-4 w-full rounded-xl border border-white/10 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-[#F4F6FF] focus:border-[#56D9EE] focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForgot(false)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-[#F4F6FF]/70 hover:text-[#F4F6FF]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForgot(false);
                  setInfoMsg(`Password reset instructions sent to ${forgotEmail || 'your inbox'}.`);
                }}
                className="neon-btn rounded-xl px-4 py-2 text-xs font-semibold text-[#080B16]"
              >
                Send Reset Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
