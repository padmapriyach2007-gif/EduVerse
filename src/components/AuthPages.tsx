import React, { useEffect, useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Zap,
  Volume2,
  VolumeX,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { api, setStoredToken } from '../lib/api';
import { UserProfile } from '../types';
import { BuddyId, MascotMood, StudyBuddyMascot } from './StudyBuddyMascot';
import { StudyBackground } from './StudyBackground';

interface AuthPagesProps {
  onSuccess: (user: UserProfile) => void;
}

const SUBJECT_PLANETS = [
  { id: 'Web Dev', label: 'Web Dev', emoji: '🌐', color: 'border-[#67E8F9]/45 bg-[#67E8F9]/10 text-[#67E8F9]' },
  { id: 'DSA & Algorithms', label: 'DSA & Algos', emoji: '🧩', color: 'border-[#A78BFA]/45 bg-[#A78BFA]/15 text-[#A78BFA]' },
  { id: 'AI & ML', label: 'AI & ML', emoji: '🤖', color: 'border-[#F17BC4]/45 bg-[#F17BC4]/12 text-[#F17BC4]' },
  { id: 'UI/UX Design', label: 'UI/UX Design', emoji: '🎨', color: 'border-[#67E8F9]/45 bg-[#67E8F9]/10 text-[#67E8F9]' },
  { id: 'Python', label: 'Python', emoji: '🐍', color: 'border-[#4ADE80]/45 bg-[#4ADE80]/10 text-[#4ADE80]' },
  { id: 'System Design', label: 'System Design', emoji: '⚡', color: 'border-[#FBBF24]/45 bg-[#FBBF24]/10 text-[#FBBF24]' },
];

function computePasswordStrength(pw: string): number {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
}

function playPortalChime(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Ignore audio context restrictions
  }
}

export const AuthPages: React.FC<AuthPagesProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  // Shared / Login state (1-screen fast login)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // 3-Step Sign-Up Quest state (preserved across Back navigation)
  const [questStep, setQuestStep] = useState<1 | 2 | 3>(1);
  const [buddy, setBuddy] = useState<BuddyId>('lumi');
  const [name, setName] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(['Web Dev', 'Python']);
  const [customCourse, setCustomCourse] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [questBadgeAwarded, setQuestBadgeAwarded] = useState(false);

  // Accessibility & UI controls (sound OFF by default; respects OS reduced-motion)
  const [reduceMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Mascot & feedback state
  const [activeField, setActiveField] = useState<'idle' | 'email' | 'password'>('idle');
  const [cursorLook, setCursorLook] = useState({ x: 0, y: 0 });
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const passwordStrength = useMemo(() => computePasswordStrength(password), [password]);

  // Track cursor in idle state
  useEffect(() => {
    if (reduceMotion) return;
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      setCursorLook({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reduceMotion]);

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError(null);
    setInfoMsg(null);
    setActiveField('idle');
  };

  // Compute mascot mood & speech
  const mascotMood: MascotMood = useMemo(() => {
    if (portalOpen) return 'success';
    if (error) return 'error';
    if (activeField === 'password') return showPassword || showConfirm ? 'password-peek' : 'password';
    if (activeField === 'email') return 'email';
    return 'idle';
  }, [portalOpen, error, activeField, showPassword, showConfirm]);

  const lookX = activeField === 'email' ? Math.min(1, email.length / 22) * 2 - 1 : cursorLook.x;
  const lookY = activeField === 'email' ? 0.35 : cursorLook.y;

  const mascotSpeech = useMemo(() => {
    if (portalOpen) return 'Portal open! Welcome to Eduverse!';
    if (error) return error;
    if (activeField === 'password') {
      return showPassword || showConfirm ? 'No peeking... okay, just one eye!' : 'Secret code safe! My eyes are covered.';
    }
    if (activeField === 'email') return 'Checking your scholar ID...';
    if (mode === 'signup') {
      if (questStep === 1) return 'Step 1: Pick your study buddy & nickname!';
      if (questStep === 2) return 'Step 2: Tap the planets you want to explore!';
      return passwordStrength >= 3
        ? 'Whoa! Your password is powering me up!'
        : 'Step 3: Add your email & a strong password!';
    }
    return 'Ready to learn? Enter your details to enter!';
  }, [portalOpen, error, activeField, showPassword, showConfirm, mode, questStep, passwordStrength]);

  const launchDashboardPortal = (user: UserProfile, isSignup: boolean) => {
    setPortalOpen(true);
    if (isSignup) setQuestBadgeAwarded(true);
    playPortalChime(soundEnabled);
    // Open portal & enter dashboard under 1.5s
    setTimeout(() => {
      onSuccess(user);
    }, reduceMotion ? 250 : 1050);
  };

  // --- REAL BACKEND LOGIN HANDLER ---
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email like alex@eduverse.io.');
      return;
    }
    if (!password) {
      setError('Please enter your password to unlock the door.');
      return;
    }

    setLoading(true);
    try {
      // Connect to real backend login API (POST /api/auth/login)
      const res = await api.login(email.trim(), password);
      setStoredToken(res.token);
      launchDashboardPortal(res.user, false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check your email or password and try again.');
    } finally {
      setLoading(false);
    }
  };

  // --- REAL BACKEND SIGN-UP QUEST HANDLER ---
  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Your nickname needs at least 2 characters.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address so we can save your progress.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match — double check both fields.');
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms and Conditions to begin your quest.');
      return;
    }

    setLoading(true);
    try {
      // Connect to real backend signup API (POST /api/auth/signup)
      const res = await api.signup(name.trim(), email.trim(), password);
      setStoredToken(res.token);
      // Save chosen subjects + custom course into user profile if supported
      const extraCourses = customCourse
        .split(',')
        .map((c) => c.trim())
        .filter((c) => c.length > 0 && !selectedSubjects.includes(c));
      const allSkills = [...selectedSubjects, ...extraCourses];
      if (allSkills.length > 0) {
        await api.updateSkillProfile(['JavaScript'], allSkills).catch(() => undefined);
      }
      launchDashboardPortal(res.user, true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  // --- REAL BACKEND OAUTH HANDLER ---
  const handleOAuth = async (provider: 'google' | 'github') => {
    setError(null);
    setLoading(true);
    try {
      // Connect to real backend OAuth endpoint (POST /api/auth/oauth)
      const res = await api.oauth(provider);
      setStoredToken(res.token);
      launchDashboardPortal(res.user, false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OAuth login failed.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSubject = (subj: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
    );
  };

  const fillDemo = () => {
    setMode('login');
    setEmail('alex@eduverse.io');
    setPassword('Password123!');
    setError(null);
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-transparent flex flex-col items-center justify-center p-3 sm:p-4">
      {!reduceMotion && <StudyBackground />}

      {/* Top-Right Sound Control (OFF by default) */}
      <div className="fixed top-4 right-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSoundEnabled((v) => !v)}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          aria-pressed={soundEnabled}
          className="rounded-xl border border-white/15 bg-[#101629]/85 backdrop-blur-md p-2 text-[#CBD5E1] hover:border-[#67E8F9]/50 hover:text-[#67E8F9] transition"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4 text-[#67E8F9]" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center gap-2.5">
        {/* Centered Title */}
        <div className="text-center">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight neon-gradient-text">
            Eduverse
          </h1>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.24em] text-[#67E8F9]">
            LEARN. PLAY. PRACTICE. EVOLVE.
          </p>
        </div>

        {/* Reactive Study Buddy Mascot */}
        <StudyBuddyMascot
          buddy={buddy}
          mood={mascotMood}
          lookX={lookX}
          lookY={lookY}
          powerLevel={mode === 'signup' ? passwordStrength : 0}
          speech={mascotSpeech}
          reduceMotion={reduceMotion}
          emailValid={/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)}
        />

        {/* Auth Card */}
        <div className="w-full glass-card rounded-3xl p-5 sm:p-6">
          {/* Login / Sign Up Switcher */}
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex rounded-xl bg-[#080B16]/85 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-[#A78BFA] to-[#67E8F9] text-[#080B16]'
                    : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                  mode === 'signup'
                    ? 'bg-gradient-to-r from-[#A78BFA] to-[#67E8F9] text-[#080B16]'
                    : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
                }`}
              >
                Sign Up Quest
              </button>
            </div>

            {mode === 'signup' && (
              <div className="flex items-center gap-2 text-xs font-semibold" aria-label={`Step ${questStep} of 3`}>
                {[
                  { step: 1, label: 'Buddy' },
                  { step: 2, label: 'Subjects' },
                  { step: 3, label: 'Account' },
                ].map(({ step, label }) => {
                  const done = questBadgeAwarded || questStep > step;
                  const active = !questBadgeAwarded && questStep === step;
                  return (
                    <div key={step} className="flex items-center gap-1.5">
                      <span
                        className={`h-2.5 w-2.5 rounded-full transition ${
                          done
                            ? 'bg-[#5EE6A8] shadow-[0_0_8px_#5EE6A8]'
                            : active
                            ? 'bg-[#5AD8EC] shadow-[0_0_10px_#5AD8EC]'
                            : 'bg-[#2A3154]'
                        }`}
                      />
                      <span className={done || active ? 'text-[#F4F6FF]' : 'text-[#AAB2D0]'}>{label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {error && (
            <div role="alert" className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#FB7185]/45 bg-[#FB7185]/10 px-4 py-3 text-sm text-[#FECDD3]">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#FB7185]" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div role="status" className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#67E8F9]/45 bg-[#67E8F9]/10 px-4 py-3 text-sm text-[#67E8F9]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          {questBadgeAwarded && (
            <div className="mb-4 flex items-center gap-3 rounded-2xl border border-amber-400/50 bg-amber-400/15 px-4 py-3 text-sm text-amber-200">
              <Trophy className="h-5 w-5 text-amber-300 shrink-0" />
              <div>
                <p className="font-bold">First Badge Unlocked: Quest Starter!</p>
                <p className="text-xs text-amber-100/80">Opening your Eduverse portal...</p>
              </div>
            </div>
          )}

          {/* === 1-SCREEN FAST LOGIN === */}
          {mode === 'login' && (
            <>
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-sm font-medium text-[#AAB2D0] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#AAB2D0] group-focus-within:text-[#5AD8EC] transition-colors" />
                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onFocus={() => setActiveField('email')}
                      onBlur={() => setActiveField('idle')}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@eduverse.io"
                      className={`edu-input w-full pl-10 pr-10 text-sm ${
                        email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
                          ? 'edu-input-valid'
                          : email && !email.includes('@')
                          ? 'edu-input-error'
                          : ''
                      }`}
                    />
                    {email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (
                      <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5EE6A8]" aria-label="Valid email" />
                    )}
                  </div>
                  {email && !email.includes('@') && (
                    <p className="mt-1 text-xs text-[#FF7A9C]">Include an @ symbol in your email address.</p>
                  )}
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-sm font-medium text-[#AAB2D0] mb-1.5">
                    Password
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#AAB2D0] group-focus-within:text-[#5AD8EC] transition-colors" />
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onFocus={() => setActiveField('password')}
                      onBlur={() => setActiveField('idle')}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`edu-input w-full pl-10 pr-11 text-sm ${
                        password.length >= 6 ? 'edu-input-valid' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#AAB2D0] hover:text-[#5AD8EC]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <label className="flex items-center gap-2 cursor-pointer text-[#AAB2D0]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#9B7BFF]"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgot(true)}
                    className="text-[#5AD8EC] hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* High-contrast crisp Login button */}
                <button
                  type="submit"
                  disabled={loading || portalOpen}
                  className="edu-btn-main w-full text-sm sm:text-base flex items-center justify-center gap-2"
                >
                  {(loading || portalOpen) && (
                    <span className="h-4 w-4 rounded-full border-2 border-white/35 border-t-white animate-spin" />
                  )}
                  <span>{portalOpen || loading ? 'Entering...' : 'Login to Eduverse'}</span>
                  {!loading && !portalOpen && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>

              <div className="mt-3 flex items-center justify-between rounded-xl border border-[#A78BFA]/25 bg-[#A78BFA]/10 px-3.5 py-2 text-xs">
                <span className="text-[#CBD5E1]">
                  Demo: <code className="text-[#67E8F9]">alex@eduverse.io</code>
                </span>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="flex items-center gap-1 rounded-lg bg-[#A78BFA]/25 px-2.5 py-1 font-semibold text-[#F8FAFC] hover:bg-[#A78BFA]/40 transition"
                >
                  <Zap className="h-3 w-3 text-[#67E8F9]" /> Auto-fill
                </button>
              </div>
            </>
          )}

          {/* === 3-STEP SIGN-UP QUEST === */}
          {mode === 'signup' && (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              {questStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-[#AAB2D0] mb-2">Choose your Study Buddy</p>
                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        { id: 'lumi' as BuddyId, label: 'Pink Plush Buddy', body: '#F472B6', belly: '#FDF2F8', ears: 'pointed' },
                        { id: 'pip' as BuddyId, label: 'Cyan Astro Buddy', body: '#38BDF8', belly: '#E0F2FE', ears: 'antenna' },
                        { id: 'nova' as BuddyId, label: 'Violet Fox Buddy', body: '#A78BFA', belly: '#EDE9FE', ears: 'fox' },
                      ].map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          aria-label={b.label}
                          aria-pressed={buddy === b.id}
                          onClick={() => setBuddy(b.id)}
                          className={`rounded-2xl border p-2.5 flex items-center justify-center transition ${
                            buddy === b.id
                              ? 'border-[#5AD8EC] bg-[#5AD8EC]/15 shadow-[0_0_16px_rgba(90,216,236,0.28)]'
                              : 'border-[#3A4270] bg-[#171D33] hover:border-[#9B7BFF]'
                          }`}
                        >
                          <svg width="58" height="52" viewBox="0 0 80 72" aria-hidden="true">
                            {b.ears === 'antenna' ? (
                              <>
                                <line x1="40" y1="16" x2="40" y2="5" stroke="#5AD8EC" strokeWidth="3" strokeLinecap="round" />
                                <circle cx="40" cy="5" r="4" fill="#5AD8EC" />
                              </>
                            ) : (
                              <>
                                <path d="M22 28 L14 8 L34 20 Z" fill={b.body} stroke="#0B1020" strokeWidth="2.5" />
                                <path d="M58 28 L66 8 L46 20 Z" fill={b.body} stroke="#0B1020" strokeWidth="2.5" />
                              </>
                            )}
                            <circle cx="40" cy="40" r="24" fill={b.body} stroke="#0B1020" strokeWidth="2.5" />
                            <ellipse cx="40" cy="47" rx="14" ry="11" fill={b.belly} />
                            <circle cx="31" cy="34" r="5.5" fill="#FFF" />
                            <circle cx="49" cy="34" r="5.5" fill="#FFF" />
                            <circle cx="31" cy="34" r="2.8" fill="#0F172A" />
                            <circle cx="49" cy="34" r="2.8" fill="#0F172A" />
                            <circle cx="32" cy="33" r="1.1" fill="#FFF" />
                            <circle cx="50" cy="33" r="1.1" fill="#FFF" />
                            <path d="M36 42 Q40 46 44 42" stroke="#0B1020" strokeWidth="2" fill="none" strokeLinecap="round" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-name" className="block text-sm font-medium text-[#F8FAFC] mb-1.5">
                      Your Nickname / Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A78BFA]" />
                      <input
                        id="signup-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Mercer"
                        className="w-full rounded-xl border border-white/15 bg-[#080B16]/85 pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#AAB6C8]/60 focus:border-[#67E8F9] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (name.trim().length < 2) {
                        setError('Enter a nickname (at least 2 characters) to continue.');
                        return;
                      }
                      setError(null);
                      setQuestStep(2);
                    }}
                    className="neon-btn w-full rounded-xl py-3 text-sm font-bold text-[#080B16] flex items-center justify-center gap-2"
                  >
                    <span>Next: Pick Subjects</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {questStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-[#AAB2D0] mb-2">
                      Top Courses (select one or more)
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {SUBJECT_PLANETS.map((planet) => {
                        const active = selectedSubjects.includes(planet.id);
                        return (
                          <button
                            key={planet.id}
                            type="button"
                            onClick={() => toggleSubject(planet.id)}
                            aria-pressed={active}
                            className={`rounded-xl border p-3 text-center text-xs sm:text-sm font-semibold transition ${
                              active ? planet.color : 'border-[#3A4270] bg-[#171D33] text-[#CBD5E1]'
                            }`}
                          >
                            <span className="mr-1.5">{planet.emoji}</span>
                            {planet.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="custom-course" className="block text-sm font-medium text-[#AAB2D0] mb-1.5">
                      Write your preferred course
                    </label>
                    <input
                      id="custom-course"
                      type="text"
                      value={customCourse}
                      onChange={(e) => setCustomCourse(e.target.value)}
                      placeholder="e.g., Cloud & DevOps, Robotics, Cybersecurity..."
                      className="edu-input w-full px-4 text-sm"
                    />
                  </div>

                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setQuestStep(1)}
                      className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-[#CBD5E1] hover:text-[#F8FAFC] flex items-center gap-1"
                    >
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setQuestStep(3);
                      }}
                      className="neon-btn flex-1 rounded-xl py-2.5 text-sm font-bold text-[#080B16] flex items-center justify-center gap-2"
                    >
                      <span>Next: Create Passkey</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {questStep === 3 && (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="signup-email" className="block text-sm font-medium text-[#F8FAFC] mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A78BFA]" />
                      <input
                        id="signup-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onFocus={() => setActiveField('email')}
                        onBlur={() => setActiveField('idle')}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@eduverse.io"
                        className="w-full rounded-xl border border-white/15 bg-[#080B16]/85 pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#AAB6C8]/60 focus:border-[#67E8F9] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-password" className="block text-sm font-medium text-[#F8FAFC] mb-1.5">
                      Password (powers up your buddy!)
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A78BFA]" />
                      <input
                        id="signup-password"
                        name="new-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={password}
                        onFocus={() => setActiveField('password')}
                        onBlur={() => setActiveField('idle')}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full rounded-xl border border-white/15 bg-[#080B16]/85 pl-10 pr-11 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#AAB6C8]/60 focus:border-[#67E8F9] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#AAB6C8] hover:text-[#67E8F9]"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <div className="mt-2 grid grid-cols-4 gap-1.5" aria-label="Password strength">
                      {[1, 2, 3, 4].map((bar) => (
                        <span
                          key={bar}
                          className={`h-1.5 rounded-full transition-colors ${
                            passwordStrength >= bar
                              ? passwordStrength >= 3
                                ? 'bg-[#5EE6A8]'
                                : passwordStrength === 2
                                ? 'bg-[#5AD8EC]'
                                : 'bg-[#FF7A9C]'
                              : 'bg-[#262C4A]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-confirm" className="block text-sm font-medium text-[#F8FAFC] mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A78BFA]" />
                      <input
                        id="signup-confirm"
                        name="confirm-password"
                        type={showConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onFocus={() => setActiveField('password')}
                        onBlur={() => setActiveField('idle')}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        className="w-full rounded-xl border border-white/15 bg-[#080B16]/85 pl-10 pr-11 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#AAB6C8]/60 focus:border-[#67E8F9] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#AAB6C8] hover:text-[#67E8F9]"
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#CBD5E1]">
                    <input
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded accent-[#A78BFA]"
                    />
                    <span>I agree to Eduverse&apos;s Terms &amp; Conditions and Community Guidelines.</span>
                  </label>

                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setQuestStep(2)}
                      className="edu-btn-back px-4 text-sm flex items-center gap-1"
                    >
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading || portalOpen}
                      className="edu-btn-main flex-1 text-sm flex items-center justify-center gap-2"
                    >
                      {(loading || portalOpen) ? (
                        <span className="h-4 w-4 rounded-full border-2 border-white/35 border-t-white animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                      <span>{loading || portalOpen ? 'Entering...' : 'Complete Quest & Enter'}</span>
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md rounded-2xl p-6">
            <h3 className="font-display text-lg font-bold text-[#F8FAFC]">Reset your password</h3>
            <p className="mt-1 text-xs text-[#AAB6C8]">
              Enter your email address and we&apos;ll send a reset link.
            </p>
            <input
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="alex@eduverse.io"
              className="mt-4 w-full rounded-xl border border-white/15 bg-[#080B16]/85 px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#67E8F9] focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForgot(false)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:text-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForgot(false);
                  setInfoMsg(`Password reset instructions sent to ${forgotEmail || 'your inbox'}.`);
                }}
                className="neon-btn rounded-xl px-4 py-2 text-xs font-bold text-[#080B16]"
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
