import React, { useState } from 'react';
import {
  User,
  BookOpen,
  Target,
  Bell,
  Palette,
  BrainCircuit,
  Shield,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Download,
  Trash2,
  Loader2,
} from 'lucide-react';
import { UserProfile } from '../types';
import { AvatarCreatorStudio } from './AvatarCreatorStudio';

interface SettingsViewProps {
  user: UserProfile;
  onSave: (payload: Partial<UserProfile>) => Promise<void>;
}

type CategoryId =
  | 'profile'
  | 'learning'
  | 'goals'
  | 'notifications'
  | 'appearance'
  | 'quiz'
  | 'security';

const CATEGORIES: Array<{ id: CategoryId; label: string; icon: React.ElementType }> = [
  { id: 'profile', label: 'Profile & Account', icon: User },
  { id: 'learning', label: 'Learning Preferences', icon: BookOpen },
  { id: 'goals', label: 'Study Goals & Productivity', icon: Target },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance & Customization', icon: Palette },
  { id: 'quiz', label: 'Quiz & Assessment', icon: BrainCircuit },
  { id: 'security', label: 'Privacy & Security', icon: Shield },
];

export const SettingsView: React.FC<SettingsViewProps> = ({ user, onSave }) => {
  const [category, setCategory] = useState<CategoryId>('profile');
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.role);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(user.dailyGoalMinutes);
  const [settings, setSettings] = useState({
    avatar: '⚡',
    language: 'English',
    learningStyle: 'Hands-on' as 'Visual' | 'Reading' | 'Video' | 'Hands-on',
    learningPace: 'Normal' as 'Relaxed' | 'Normal' | 'Intensive',
    weeklyGoalHours: 8,
    reminderTime: '19:30',
    pomodoroMinutes: 25,
    breakMinutes: 5,
    focusMode: false,
    notifAssignments: true,
    notifQuizzes: true,
    notifAchievements: true,
    notifWeeklyReport: true,
    notifEmail: true,
    notifPush: false,
    themeMode: 'Dark' as 'Dark' | 'Light' | 'System',
    accentColor: '#9B7BFF',
    fontSize: 'Medium' as 'Small' | 'Medium' | 'Large',
    density: 'Comfortable' as 'Compact' | 'Comfortable' | 'Spacious',
    quizQuestions: 10,
    quizTimer: true,
    quizInstantAnswers: true,
    quizRetakes: true,
    quizRandomize: true,
    quizExplanations: true,
    quizPassingScore: 70,
    twoFactor: false,
    profileVisibility: 'Public' as 'Public' | 'Peers Only' | 'Private',
    ...user.settings,
  });

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sessions, setSessions] = useState([
    { id: 's1', device: 'Windows 11 · Chrome (This device)', location: 'Active now', current: true },
    { id: 's2', device: 'iPad Pro · Safari', location: '2 hours ago', current: false },
  ]);
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confPw, setConfPw] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (name.trim().length < 2 || !email.includes('@')) {
      setErrorMsg('Please enter a valid Display Name and Email Address.');
      return;
    }
    setSaving(true);
    try {
      await onSave({ name: name.trim(), role: role.trim(), dailyGoalMinutes, settings });
      setStatusMsg('Preferences saved and synchronized across Eduverse!');
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    const defaults: UserProfile['settings'] = {
      soundEffects: true,
      dailyReminders: true,
      publicProfile: true,
      reducedMotion: false,
      preferredDifficulty: 'Intermediate',
      avatar: '⚡',
      language: 'English',
      learningStyle: 'Hands-on',
      learningPace: 'Normal',
      weeklyGoalHours: 8,
      reminderTime: '19:30',
      pomodoroMinutes: 25,
      breakMinutes: 5,
      focusMode: false,
      notifAssignments: true,
      notifQuizzes: true,
      notifAchievements: true,
      notifWeeklyReport: true,
      notifEmail: true,
      notifPush: false,
      themeMode: 'Dark',
      accentColor: '#9B7BFF',
      fontSize: 'Medium',
      density: 'Comfortable',
      quizQuestions: 10,
      quizTimer: true,
      quizInstantAnswers: true,
      quizRetakes: true,
      quizRandomize: true,
      quizExplanations: true,
      quizPassingScore: 70,
      twoFactor: false,
      profileVisibility: 'Public',
    };
    setDailyGoalMinutes(45);
    setSettings((prev) => ({ ...prev, ...defaults }));
    await onSave({ dailyGoalMinutes: 45, settings: defaults });
    setStatusMsg('Settings reset to default values.');
  };

  const exportData = () => {
    const blob = new Blob(
      [JSON.stringify({ user: { name, email, role, xp: user.xp }, settings }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eduverse-settings-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-[#AAB6C8]">
          Manage your profile, learning preferences, goals, notifications, and security.
        </p>
        {!confirmResetOpen ? (
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="self-end sm:self-auto flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-semibold text-[#CBD5E1] hover:border-[#F17BC4]/40 hover:text-[#F17BC4] transition"
          >
            <RotateCcw className="h-4 w-4" />
            Reset to Defaults
          </button>
        ) : (
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={async () => {
                await handleReset();
                setConfirmResetOpen(false);
              }}
              className="rounded-xl bg-[#F17BC4] px-3.5 py-2 text-xs font-bold text-[#080B16]"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(false)}
              className="rounded-xl border border-white/15 px-3.5 py-2 text-xs text-[#CBD5E1]"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Category Sidebar */}
      <aside className="lg:col-span-4 glass-card rounded-3xl p-4 sm:p-5 h-fit space-y-2">
        <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[#56D9EE]">
          Settings Categories
        </p>
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                setErrorMsg(null);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-[#56D9EE]/12 border border-[#56D9EE]/50 text-[#56D9EE] shadow-[0_0_16px_rgba(86,217,238,0.14)]'
                  : 'border border-transparent text-[#F4F6FF]/70 hover:bg-white/[0.04] hover:text-[#F4F6FF]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Active Category Form */}
      <form onSubmit={handleSave} className="lg:col-span-8 glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-[#F17BC4]/40 bg-[#F17BC4]/10 px-4 py-3 text-xs text-[#F17BC4]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {statusMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-[#56D9EE]/40 bg-[#56D9EE]/10 px-4 py-3 text-xs text-[#56D9EE]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {category === 'profile' && (
          <div className="space-y-5">
            <h2 className="font-display text-xl font-bold text-[#F4F6FF]">Profile &amp; Account</h2>
            <AvatarCreatorStudio
              user={user}
              initialConfig={settings.avatarConfig}
              onSaveAvatar={async (avatarConfig) => {
                const nextSettings = { ...settings, avatarConfig };
                setSettings(nextSettings);
                await onSave({ name: name.trim(), role: role.trim(), dailyGoalMinutes, settings: nextSettings });
              }}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Learning Title</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Learning Level</label>
                <select
                  value={settings.preferredDifficulty}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      preferredDifficulty: e.target.value as 'Beginner' | 'Intermediate' | 'Advanced',
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Preferred Language</label>
                <select
                  value={settings.language}
                  onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                >
                  {['English', 'Spanish', 'Hindi', 'French', 'German', 'Japanese'].map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {category === 'learning' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[#F4F6FF]">Learning Preferences</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Preferred Learning Style</label>
                <select
                  value={settings.learningStyle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      learningStyle: e.target.value as 'Visual' | 'Reading' | 'Video' | 'Hands-on',
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                >
                  <option>Visual</option>
                  <option>Reading</option>
                  <option>Video</option>
                  <option>Hands-on</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Learning Pace</label>
                <select
                  value={settings.learningPace}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      learningPace: e.target.value as 'Relaxed' | 'Normal' | 'Intensive',
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                >
                  <option>Relaxed</option>
                  <option>Normal</option>
                  <option>Intensive</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {category === 'goals' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[#F4F6FF]">Study Goals & Productivity</h2>
            <div>
              <label className="block text-xs text-[#F4F6FF]/75 mb-1">
                Daily Learning Goal: <strong className="text-[#56D9EE]">{dailyGoalMinutes} min</strong>
              </label>
              <input
                type="range"
                min={15}
                max={180}
                value={dailyGoalMinutes}
                onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                className="w-full accent-[#9B7BFF]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1">Weekly Goal (hours)</label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={settings.weeklyGoalHours}
                  onChange={(e) => setSettings({ ...settings, weeklyGoalHours: Number(e.target.value) })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2 text-sm text-[#F4F6FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1">Reminder Time</label>
                <input
                  type="time"
                  value={settings.reminderTime}
                  onChange={(e) => setSettings({ ...settings, reminderTime: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2 text-sm text-[#F4F6FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1">Pomodoro (min)</label>
                <input
                  type="number"
                  min={15}
                  max={60}
                  value={settings.pomodoroMinutes}
                  onChange={(e) => setSettings({ ...settings, pomodoroMinutes: Number(e.target.value) })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2 text-sm text-[#F4F6FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1">Break Duration (min)</label>
                <input
                  type="number"
                  min={5}
                  max={20}
                  value={settings.breakMinutes}
                  onChange={(e) => setSettings({ ...settings, breakMinutes: Number(e.target.value) })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2 text-sm text-[#F4F6FF]"
                />
              </div>
            </div>
            <label className="flex items-center justify-between cursor-pointer pt-2">
              <span className="text-sm text-[#F4F6FF]/85">Focus Mode (hide distractions during lessons)</span>
              <input
                type="checkbox"
                checked={Boolean(settings.focusMode)}
                onChange={(e) => setSettings({ ...settings, focusMode: e.target.checked })}
                className="h-4 w-4 accent-[#56D9EE]"
              />
            </label>
          </div>
        )}

        {category === 'notifications' && (
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#F4F6FF] mb-2">Notifications</h2>
            {[
              { key: 'dailyReminders', label: 'Daily Learning Reminders' },
              { key: 'notifAssignments', label: 'Assignment Deadline Alerts' },
              { key: 'notifQuizzes', label: 'Quiz and Test Reminders' },
              { key: 'notifAchievements', label: 'Achievement Notifications' },
              { key: 'notifWeeklyReport', label: 'Weekly Progress Reports' },
              { key: 'notifEmail', label: 'Email Notifications' },
              { key: 'notifPush', label: 'Push Notifications' },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between cursor-pointer py-1.5 border-b border-white/5">
                <span className="text-sm text-[#F4F6FF]/85">{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings[item.key as keyof typeof settings])}
                  onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                  className="h-4 w-4 accent-[#56D9EE]"
                />
              </label>
            ))}
          </div>
        )}

        {category === 'appearance' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[#F4F6FF]">Appearance & Customization</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Theme Mode</label>
                <select
                  value={settings.themeMode}
                  onChange={(e) => setSettings({ ...settings, themeMode: e.target.value as 'Dark' | 'Light' | 'System' })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                >
                  <option>Dark</option>
                  <option>Light</option>
                  <option>System</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Accent Color</label>
                <select
                  value={settings.accentColor}
                  onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                >
                  <option value="#9B7BFF">Neon Purple (#9B7BFF)</option>
                  <option value="#56D9EE">Electric Cyan (#56D9EE)</option>
                  <option value="#F17BC4">Cyber Pink (#F17BC4)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Font Size</label>
                <select
                  value={settings.fontSize}
                  onChange={(e) => setSettings({ ...settings, fontSize: e.target.value as 'Small' | 'Medium' | 'Large' })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                >
                  <option>Small</option>
                  <option>Medium</option>
                  <option>Large</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Interface Density</label>
                <select
                  value={settings.density}
                  onChange={(e) => setSettings({ ...settings, density: e.target.value as 'Compact' | 'Comfortable' | 'Spacious' })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF]"
                >
                  <option>Compact</option>
                  <option>Comfortable</option>
                  <option>Spacious</option>
                </select>
              </div>
            </div>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-[#F4F6FF]/85">Reduced Motion (disable background animations)</span>
              <input
                type="checkbox"
                checked={Boolean(settings.reducedMotion)}
                onChange={(e) => setSettings({ ...settings, reducedMotion: e.target.checked })}
                className="h-4 w-4 accent-[#56D9EE]"
              />
            </label>
          </div>
        )}

        {category === 'quiz' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[#F4F6FF]">Quiz & Assessment Preferences</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Questions Per Quiz</label>
                <input
                  type="number"
                  min={5}
                  max={30}
                  value={settings.quizQuestions}
                  onChange={(e) => setSettings({ ...settings, quizQuestions: Number(e.target.value) })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2 text-sm text-[#F4F6FF]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Passing Score (%)</label>
                <input
                  type="number"
                  min={50}
                  max={95}
                  value={settings.quizPassingScore}
                  onChange={(e) => setSettings({ ...settings, quizPassingScore: Number(e.target.value) })}
                  className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2 text-sm text-[#F4F6FF]"
                />
              </div>
            </div>
            {[
              { key: 'quizTimer', label: 'Enable Quiz Timer' },
              { key: 'quizInstantAnswers', label: 'Show Correct Answers Immediately' },
              { key: 'quizRetakes', label: 'Allow Quiz Retakes' },
              { key: 'quizRandomize', label: 'Randomize Questions' },
              { key: 'quizExplanations', label: 'Show Answer Explanations' },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between cursor-pointer py-1">
                <span className="text-sm text-[#F4F6FF]/85">{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings[item.key as keyof typeof settings])}
                  onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                  className="h-4 w-4 accent-[#56D9EE]"
                />
              </label>
            ))}
          </div>
        )}

        {category === 'security' && (
          <div className="space-y-5">
            <h2 className="font-display text-xl font-bold text-[#F4F6FF]">Privacy & Security</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="password"
                value={curPw}
                onChange={(e) => setCurPw(e.target.value)}
                placeholder="Current password"
                className="rounded-xl border border-white/10 bg-[#080B16] px-3 py-2 text-xs text-[#F4F6FF]"
              />
              <input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="New password (8+ chars)"
                className="rounded-xl border border-white/10 bg-[#080B16] px-3 py-2 text-xs text-[#F4F6FF]"
              />
              <input
                type="password"
                value={confPw}
                onChange={(e) => setConfPw(e.target.value)}
                placeholder="Confirm new password"
                className="rounded-xl border border-white/10 bg-[#080B16] px-3 py-2 text-xs text-[#F4F6FF]"
              />
            </div>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-[#F4F6FF]/85">Two-Factor Authentication (2FA)</span>
              <input
                type="checkbox"
                checked={Boolean(settings.twoFactor)}
                onChange={(e) => setSettings({ ...settings, twoFactor: e.target.checked })}
                className="h-4 w-4 accent-[#56D9EE]"
              />
            </label>

            <div>
              <label className="block text-xs text-[#F4F6FF]/75 mb-1.5">Profile Visibility</label>
              <select
                value={settings.profileVisibility}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    profileVisibility: e.target.value as 'Public' | 'Peers Only' | 'Private',
                  })
                }
                className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2 text-sm text-[#F4F6FF]"
              >
                <option>Public</option>
                <option>Peers Only</option>
                <option>Private</option>
              </select>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#F4F6FF]/70">Active Sessions</p>
              {sessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#080B16]/70 px-3.5 py-2.5 text-xs">
                  <span>{s.device} · {s.location}</span>
                  {!s.current && (
                    <button
                      type="button"
                      onClick={() => setSessions((prev) => prev.filter((x) => x.id !== s.id))}
                      className="text-[#F17BC4] hover:underline"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={exportData}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-[#56D9EE] hover:border-[#56D9EE]/40 flex items-center gap-1.5"
              >
                <Download className="h-3.5 w-3.5" /> Export Data (JSON)
              </button>
              <label className="flex items-center gap-2 text-xs text-[#F4F6FF]/70">
                <input
                  type="checkbox"
                  checked={confirmDelete}
                  onChange={(e) => setConfirmDelete(e.target.checked)}
                  className="accent-[#F17BC4]"
                />
                Confirm delete
              </label>
              <button
                type="button"
                disabled={!confirmDelete}
                onClick={() => setStatusMsg('Account deletion request recorded.')}
                className="rounded-xl border border-[#F17BC4]/40 bg-[#F17BC4]/10 px-4 py-2 text-xs font-semibold text-[#F17BC4] disabled:opacity-40 flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Account
              </button>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-white/10">
          <button
            type="submit"
            disabled={saving}
            className="neon-btn rounded-xl px-6 py-2.5 text-xs font-semibold text-[#080B16] flex items-center gap-2 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
};
