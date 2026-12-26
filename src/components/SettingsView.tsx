import React, { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { UserProfile } from '../types';

interface SettingsViewProps {
  user: UserProfile;
  onSave: (payload: Partial<UserProfile>) => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ user, onSave }) => {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(user.dailyGoalMinutes);
  const [settings, setSettings] = useState(user.settings);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ name, role, dailyGoalMinutes, settings });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl glass-card rounded-3xl p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#F4F6FF]">Profile & Learning Preferences</h2>
        <p className="text-xs text-[#F4F6FF]/60">Customize your Eduverse profile, daily goal, and experience</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#F4F6FF]/75 mb-1.5">Display Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF] focus:border-[#56D9EE] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#F4F6FF]/75 mb-1.5">Learning Title</label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF] focus:border-[#56D9EE] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#F4F6FF]/75 mb-1.5">
            Daily Goal (Minutes)
          </label>
          <input
            type="number"
            min={10}
            max={240}
            value={dailyGoalMinutes}
            onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
            className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2.5 text-sm text-[#F4F6FF] focus:border-[#56D9EE] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#F4F6FF]/75 mb-1.5">
            Preferred Difficulty
          </label>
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
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-white/10">
        {[
          { key: 'soundEffects', label: 'Gamified UI sound effects' },
          { key: 'dailyReminders', label: 'Daily streak protection reminders' },
          { key: 'publicProfile', label: 'Show profile on Skill Exchange & Leaderboard' },
        ].map((item) => (
          <label key={item.key} className="flex items-center justify-between cursor-pointer py-1">
            <span className="text-sm text-[#F4F6FF]/85">{item.label}</span>
            <input
              type="checkbox"
              checked={Boolean(settings[item.key as keyof typeof settings])}
              onChange={(e) =>
                setSettings({ ...settings, [item.key]: e.target.checked })
              }
              className="h-4 w-4 accent-[#56D9EE]"
            />
          </label>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2">
        {savedMsg ? (
          <span className="text-xs text-[#56D9EE] flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" /> Settings saved!
          </span>
        ) : (
          <span />
        )}
        <button
          type="submit"
          className="neon-btn rounded-xl px-5 py-2.5 text-xs font-semibold text-[#080B16] flex items-center gap-2"
        >
          <Save className="h-4 w-4" /> Save Preferences
        </button>
      </div>
    </form>
  );
};
