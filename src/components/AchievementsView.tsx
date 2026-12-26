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
import { LeaderboardArena } from './LeaderboardArena';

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
  const [loading, setLoading] = useState(true);
  const [showAllTx, setShowAllTx] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [data, setData] = useState<Awaited<ReturnType<typeof api.getAchievements>> | null>(null);

  const refreshAchievements = () =>
    api.getAchievements().then((res) => setData(res));

  useEffect(() => {
    let active = true;
    refreshAchievements()
      .catch(() => undefined)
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

  const { levelInfo, achievements, transactions, missions = [] } = data;
  const unlockedList = achievements.filter((a) => a.status === 'unlocked');
  const inProgressList = achievements.filter((a) => a.status === 'in_progress');
  const completionPct = Math.round((unlockedList.length / achievements.length) * 100);
  const totalBonusXp = unlockedList.reduce((acc, a) => acc + a.xp_reward, 0);

  const unclaimedReady = missions.filter((m) => m.completed && !m.claimed).length;
  const encourageMsg =
    levelInfo.totalXp === 0
      ? 'Your next adventure starts with one lesson! Complete a video or quiz to earn your first XP.'
      : unclaimedReady > 0
      ? `You have ${unclaimedReady} completed mission reward(s) ready to claim below!`
      : levelInfo.xpToNextLevel > 0 && levelInfo.xpToNextLevel <= 250
      ? `You're only ${levelInfo.xpToNextLevel.toLocaleString()} XP away from Level ${levelInfo.level + 1}!`
      : `You've collected ${unlockedList.length} achievements. Keep exploring to unlock your next badge!`;

  const handleClaimMission = async (missionId: string) => {
    setClaimingId(missionId);
    try {
      await api.claimMission(missionId);
      await refreshAchievements();
    } finally {
      setClaimingId(null);
    }
  };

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
      {/* Personalized Dynamic Encouragement */}
      <div className="rounded-2xl border border-[#56D9EE]/35 bg-[#56D9EE]/10 px-5 py-3.5 text-xs sm:text-sm text-[#F4F6FF] flex items-center gap-2.5">
        <Sparkles className="h-4 w-4 text-[#56D9EE] shrink-0" />
        <span>{encourageMsg}</span>
      </div>

      {/* 10-Level Student Learning Journey */}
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

        {/* 10-Stage Adventure Milestones */}
        <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-5 sm:grid-cols-10 gap-2 text-center">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((lvlNum) => {
            const done = levelInfo.level > lvlNum;
            const current = levelInfo.level === lvlNum;
            return (
              <div key={lvlNum} className="rounded-xl bg-[#080B16]/60 py-2 border border-white/5">
                <div className="text-sm">{done ? '🏆' : current ? '⭐' : '○'}</div>
                <div className={`text-[10px] font-bold ${done || current ? 'text-[#56D9EE]' : 'text-[#F4F6FF]/40'}`}>
                  Lv.{lvlNum}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily & Weekly Missions Board */}
      {missions.length > 0 && (
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#F4F6FF]">🎯 Daily &amp; Weekly Missions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {missions.map((m) => (
              <div key={m.id} className="rounded-2xl border border-white/10 bg-[#080B16]/70 p-4 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#56D9EE]">
                    {m.scope} · +{m.xp} XP
                  </span>
                  <h4 className="font-display text-sm font-bold text-[#F4F6FF] mt-1">{m.title}</h4>
                  <p className="text-[11px] text-[#F4F6FF]/60 mt-0.5">{m.desc}</p>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[11px] font-mono text-[#F4F6FF]/70">
                    <span>Progress</span>
                    <span>{m.current}/{m.target}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE]"
                      style={{ width: `${Math.min(100, Math.round((m.current / m.target) * 100))}%` }}
                    />
                  </div>
                  {m.claimed ? (
                    <span className="block text-center text-[11px] font-semibold text-emerald-400">Claimed ✓</span>
                  ) : m.completed ? (
                    <button
                      type="button"
                      disabled={claimingId === m.id}
                      onClick={() => handleClaimMission(m.id)}
                      className="neon-btn w-full rounded-lg py-1.5 text-[11px] font-semibold text-[#080B16]"
                    >
                      {claimingId === m.id ? 'Claiming...' : 'Claim XP'}
                    </button>
                  ) : (
                    <span className="block text-center text-[11px] text-[#F4F6FF]/45">In Progress</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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

      {/* Open Storybook Journey: Chapter I & Chapter II */}
      <div className="glass-card rounded-3xl p-6 space-y-5 border border-amber-400/30">
        <div className="text-center space-y-1">
          <span className="inline-block rounded-full border border-amber-400/40 bg-amber-400/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
            📖 The Eduverse Chronicle
          </span>
          <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
            {user.name}&apos;s Storybook Journey
          </h3>
          <p className="text-xs text-[#AAB6C8]">
            Every lesson, quiz, and challenge writes a new page in your learning legend.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-6 rounded-2xl border border-[#9B7BFF]/30 bg-[#080B16]/75 p-5 space-y-3">
            <h4 className="font-display text-base font-bold text-[#F8FAFC] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#56D9EE]" />
              Chapter I · Badge Chronicles
            </h4>
            {recentUnlocked.length === 0 ? (
              <p className="text-xs italic text-[#CBD5E1] leading-relaxed">
                &ldquo;Once upon a time in Eduverse, a new scholar opened their chronicle... Complete your first lesson or quiz to unlock your very first badge and begin Chapter I!&rdquo;
              </p>
            ) : (
              <div className="space-y-3">
                {recentUnlocked.map((a, idx) => (
                  <div key={a.id} className="border-l-2 border-[#67E8F9] pl-3 space-y-0.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#F8FAFC]">
                        <span className="text-amber-300 mr-1.5">Page {idx + 1}:</span>
                        {a.name}
                      </span>
                      <span className="font-mono font-semibold text-[#56D9EE]">+{a.xp_reward} XP</span>
                    </div>
                    <p className="text-xs text-[#AAB6C8]">{a.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="xl:col-span-6 rounded-2xl border border-[#56D9EE]/30 bg-[#080B16]/75 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-base font-bold text-[#F8FAFC] flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#9B7BFF]" />
                Chapter II · Trail of Progress
              </h4>
              {transactions.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAllTx((v) => !v)}
                  className="text-xs text-[#56D9EE] hover:underline"
                >
                  {showAllTx ? 'Show Recent' : `View All (${transactions.length})`}
                </button>
              )}
            </div>
            {transactions.length === 0 ? (
              <p className="text-xs italic text-[#CBD5E1] leading-relaxed">
                &ldquo;The ink is ready and the pages are blank. Solve a challenge, watch a lesson, or ace a quiz to record your first milestone!&rdquo;
              </p>
            ) : (
              <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                {(showAllTx ? transactions : transactions.slice(0, 5)).map((tx) => (
                  <div key={tx.id} className="border-l-2 border-[#A78BFA] pl-3 flex items-center justify-between text-xs">
                    <div className="min-w-0 pr-2">
                      <p className="text-[#F8FAFC] font-medium truncate">{tx.reason}</p>
                      <p className="text-xs text-[#AAB6C8]">{tx.created_at.slice(0, 16).replace('T', ' ')}</p>
                    </div>
                    <span className="font-mono font-bold text-[#56D9EE] shrink-0">+{tx.xp_amount} XP</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3D Gaming Leaderboard & DEFEAT THE CHAMPIONS */}
      <LeaderboardArena user={user} />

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
