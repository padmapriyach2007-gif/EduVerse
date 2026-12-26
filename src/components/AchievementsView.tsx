import React, { useEffect, useState } from 'react';
import {
  Trophy,
  Lock,
  Sparkles,
  Flame,
  Zap,
  Crown,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { UserProfile } from '../types';
import { api } from '../lib/api';

interface AchievementsViewProps {
  user: UserProfile;
}

type FilterOption =
  | 'All'
  | 'Common'
  | 'Rare'
  | 'Epic'
  | 'Legendary'
  | 'Unlocked'
  | 'Locked'
  | 'In Progress';

const FILTERS: FilterOption[] = [
  'All',
  'Common',
  'Rare',
  'Epic',
  'Legendary',
  'Unlocked',
  'In Progress',
  'Locked',
];

const RARITY_STYLES: Record<string, { badge: string; border: string; iconBg: string }> = {
  Common: {
    badge: 'bg-slate-400/15 text-slate-200 border border-slate-400/30',
    border: 'border-slate-400/30',
    iconBg: 'from-slate-400/20 to-[#56D9EE]/20 text-slate-200',
  },
  Rare: {
    badge: 'bg-[#56D9EE]/15 text-[#56D9EE] border border-[#56D9EE]/40',
    border: 'border-[#56D9EE]/45 shadow-[0_0_24px_rgba(86,217,238,0.12)]',
    iconBg: 'from-[#56D9EE]/30 to-[#3B82F6]/30 text-[#56D9EE]',
  },
  Epic: {
    badge: 'bg-[#9B7BFF]/20 text-[#9B7BFF] border border-[#9B7BFF]/45',
    border: 'border-[#9B7BFF]/50 shadow-[0_0_24px_rgba(155,123,255,0.16)]',
    iconBg: 'from-[#9B7BFF]/35 to-[#6366F1]/30 text-[#9B7BFF]',
  },
  Legendary: {
    badge: 'bg-gradient-to-r from-[#F17BC4]/25 to-amber-400/25 text-amber-300 border border-amber-400/45',
    border: 'border-amber-400/50 shadow-[0_0_28px_rgba(251,191,36,0.16)]',
    iconBg: 'from-amber-400/30 to-[#F17BC4]/30 text-amber-300',
  },
};

export const AchievementsView: React.FC<AchievementsViewProps> = ({ user }) => {
  const [filter, setFilter] = useState<FilterOption>('All');
  const [lbTab, setLbTab] = useState<'daily' | 'weekly'>('daily');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Awaited<ReturnType<typeof api.getAchievements>> | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getAchievements()
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user.xp, user.completedLessons.length, user.quizHistory.length]);

  if (loading || !data) {
    return (
      <div className="glass-card rounded-3xl p-8 text-center text-sm text-[#F4F6FF]/70">
        Loading achievements & XP ledger...
      </div>
    );
  }

  const { levelInfo, achievements, transactions } = data;
  const unlockedList = achievements.filter((a) => a.status === 'unlocked');
  const inProgressList = achievements.filter((a) => a.status === 'in_progress');
  const completionPct = Math.round((unlockedList.length / achievements.length) * 100);
  const totalBonusXp = unlockedList.reduce((acc, a) => acc + a.xp_reward, 0);

  const filtered = achievements.filter((a) => {
    if (filter === 'All') return true;
    if (filter === 'Unlocked') return a.status === 'unlocked';
    if (filter === 'Locked') return a.status === 'locked';
    if (filter === 'In Progress') return a.status === 'in_progress';
    return a.rarity === filter;
  });

  const recentUnlocked = unlockedList.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* 10-Level Progression Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9B7BFF] to-[#56D9EE] text-[#080B16] shadow-[0_0_24px_rgba(86,217,238,0.35)]">
              <Crown className="h-7 w-7" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#56D9EE]">
                Level {levelInfo.level} of 10
              </span>
              <h2 className="font-display text-2xl font-bold text-[#F4F6FF]">
                {levelInfo.title}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <div className="rounded-2xl border border-white/10 bg-[#080B16]/70 px-4 py-2.5">
              <span className="text-[#F4F6FF]/55 block">Total XP</span>
              <span className="font-mono text-base font-bold text-[#56D9EE]">
                {levelInfo.totalXp.toLocaleString()} XP
              </span>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#080B16]/70 px-4 py-2.5">
              <span className="text-[#F4F6FF]/55 block">Next Level</span>
              <span className="font-mono text-base font-bold text-[#9B7BFF]">
                {levelInfo.xpToNextLevel > 0 ? `${levelInfo.xpToNextLevel.toLocaleString()} XP left` : 'Max Level!'}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs text-[#F4F6FF]/65 mb-1.5">
            <span>Level {levelInfo.level} Progress</span>
            <span className="font-mono text-[#56D9EE]">{levelInfo.progressPct}%</span>
          </div>
          <div className="h-3 w-full rounded-full bg-[#080B16] border border-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#9B7BFF] via-[#56D9EE] to-[#F17BC4] transition-all duration-700"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Achievement Statistics */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Unlocked', value: `${unlockedList.length} / ${achievements.length}`, sub: `${completionPct}% complete`, icon: Trophy, color: 'text-[#56D9EE]' },
          { label: 'In Progress', value: `${inProgressList.length}`, sub: 'Close to unlocking', icon: Clock, color: 'text-[#9B7BFF]' },
          { label: 'Achievement XP', value: `+${totalBonusXp.toLocaleString()}`, sub: 'Earned from badges', icon: Zap, color: 'text-amber-300' },
          { label: 'Active Streak', value: `${user.streak} Days`, sub: 'Keep momentum going', icon: Flame, color: 'text-[#F17BC4]' },
        ].map((stat) => (
          <div key={stat.label} className="glass-card rounded-2xl p-5 flex items-center gap-3.5">
            <div className="rounded-xl bg-white/[0.04] p-2.5 border border-white/10">
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-xs text-[#F4F6FF]/60">{stat.label}</p>
              <p className="font-display text-lg font-bold text-[#F4F6FF]">{stat.value}</p>
              <p className="text-[11px] text-[#F4F6FF]/50">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Achievements & Recent XP Transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 glass-card rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-[#F4F6FF] flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#56D9EE]" />
            Recent Achievements
          </h3>
          {recentUnlocked.length === 0 ? (
            <p className="text-xs text-[#F4F6FF]/60">Complete lessons or quizzes to unlock your first achievement!</p>
          ) : (
            <div className="space-y-2.5">
              {recentUnlocked.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#080B16]/70 px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#56D9EE]" />
                    <div>
                      <p className="text-xs font-bold text-[#F4F6FF]">{a.name}</p>
                      <p className="text-[11px] text-[#F4F6FF]/55">{a.rarity} · {a.category}</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#56D9EE]">+{a.xp_reward} XP</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="xl:col-span-6 glass-card rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-[#F4F6FF] flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#9B7BFF]" />
            Recent XP Transactions
          </h3>
          {transactions.length === 0 ? (
            <p className="text-xs text-[#F4F6FF]/60">No XP transactions recorded yet.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#080B16]/70 px-3.5 py-2 text-xs">
                  <span className="text-[#F4F6FF]/85 truncate pr-2">{tx.reason}</span>
                  <span className="font-mono font-bold text-[#56D9EE] shrink-0">+{tx.xp_amount} XP</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Daily & Weekly Leaderboard + Other Participants' Achievements */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#F4F6FF] flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[#F17BC4]" />
              Leaderboard
            </h3>
            <div className="flex rounded-lg bg-[#080B16] p-1 border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setLbTab('daily')}
                className={`px-3 py-1 rounded-md font-semibold transition ${
                  lbTab === 'daily' ? 'bg-[#56D9EE]/20 text-[#56D9EE]' : 'text-[#F4F6FF]/60'
                }`}
              >
                Daily
              </button>
              <button
                type="button"
                onClick={() => setLbTab('weekly')}
                className={`px-3 py-1 rounded-md font-semibold transition ${
                  lbTab === 'weekly' ? 'bg-[#9B7BFF]/25 text-[#9B7BFF]' : 'text-[#F4F6FF]/60'
                }`}
              >
                Weekly
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {[
              { name: 'Arjun Patel', daily: 420, weekly: 6420 },
              { name: 'Maya Lin', daily: 360, weekly: 5890 },
              { name: `${user.name} (You)`, daily: Math.min(user.xp, 150), weekly: user.xp, isMe: true },
              { name: 'Sofia Alvarez', daily: 290, weekly: 4310 },
              { name: 'Devon Brooks', daily: 210, weekly: 3740 },
            ]
              .sort((a, b) => (lbTab === 'daily' ? b.daily - a.daily : b.weekly - a.weekly))
              .map((row, idx) => (
                <div
                  key={row.name}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs border ${
                    row.isMe ? 'border-[#56D9EE]/45 bg-[#56D9EE]/10' : 'border-white/5 bg-[#080B16]/65'
                  }`}
                >
                  <span className="font-semibold text-[#F4F6FF]">
                    #{idx + 1} {row.name}
                  </span>
                  <span className="font-mono font-bold text-[#56D9EE]">
                    {(lbTab === 'daily' ? row.daily : row.weekly).toLocaleString()} XP
                  </span>
                </div>
              ))}
          </div>
        </div>

        <div className="xl:col-span-7 glass-card rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-[#F4F6FF] flex items-center gap-2">
            <Crown className="h-4 w-4 text-amber-300" />
            Community Participants &amp; Their Achievements
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { name: 'Arjun Patel', level: 'Level 7 · Tech Innovator', badges: ['QuizVerse Ace (Epic)', 'Algorithm Tactician (Epic)', 'Polymath Scholar (Legendary)'] },
              { name: 'Maya Lin', level: 'Level 6 · Quiz Challenger', badges: ['Web Architect (Rare)', 'Creative Builder (Epic)', 'Peer Mentor (Epic)'] },
              { name: 'Sofia Alvarez', level: 'Level 5 · Code Explorer', badges: ['Code Ninja (Rare)', 'Archive Scholar (Rare)', 'Community Catalyst (Rare)'] },
              { name: 'Devon Brooks', level: 'Level 4 · Skill Builder', badges: ['Hello World (Common)', 'Lesson Sprinter (Rare)', 'Peer Connector (Rare)'] },
            ].map((p) => (
              <div key={p.name} className="rounded-xl border border-white/10 bg-[#080B16]/70 p-3.5 space-y-2">
                <div>
                  <p className="text-sm font-bold text-[#F4F6FF]">{p.name}</p>
                  <p className="text-[11px] text-[#56D9EE]">{p.level}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.badges.map((b) => (
                    <span key={b} className="rounded-md bg-[#9B7BFF]/15 border border-[#9B7BFF]/30 px-2 py-0.5 text-[10px] text-[#F4F6FF]/85">
                      🏅 {b}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === f
                ? 'bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] text-[#080B16]'
                : 'border border-white/10 bg-white/[0.03] text-[#F4F6FF]/70 hover:text-[#F4F6FF]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* 30+ Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((a) => {
          const rStyle = RARITY_STYLES[a.rarity] || RARITY_STYLES.Common;
          const pct = Math.min(100, Math.round((a.current / a.target_value) * 100));
          const isUnlocked = a.status === 'unlocked';
          return (
            <div
              key={a.id}
              className={`glass-card glass-card-hover rounded-2xl p-6 border transition ${
                isUnlocked ? rStyle.border : 'border-white/10 opacity-85'
              }`}
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${
                    isUnlocked ? rStyle.iconBg : 'from-white/5 to-white/5 text-[#F4F6FF]/40'
                  }`}
                >
                  {isUnlocked ? <Trophy className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${rStyle.badge}`}>
                  {a.rarity}
                </span>
              </div>

              <h3 className="mt-4 font-display text-base font-bold text-[#F4F6FF]">{a.name}</h3>
              <p className="mt-1 text-xs text-[#F4F6FF]/65">{a.description}</p>

              {/* Progress indicator */}
              <div className="mt-4">
                <div className="flex justify-between text-[11px] text-[#F4F6FF]/55 mb-1">
                  <span>{a.category}</span>
                  <span className="font-mono">
                    {a.current} / {a.target_value}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#080B16] overflow-hidden border border-white/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-[#56D9EE] font-mono flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" /> +{a.xp_reward} XP
                </span>
                <span
                  className={
                    isUnlocked
                      ? 'text-[#56D9EE] font-semibold'
                      : a.status === 'in_progress'
                      ? 'text-[#9B7BFF] font-medium'
                      : 'text-[#F4F6FF]/45'
                  }
                >
                  {isUnlocked ? 'Unlocked' : a.status === 'in_progress' ? 'In Progress' : 'Locked'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
