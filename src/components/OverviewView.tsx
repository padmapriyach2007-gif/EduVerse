import React from 'react';
import {
  Flame,
  Zap,
  CheckCircle2,
  Compass,
  Target,
  Play,
  Trophy,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import { NavSection, UserProfile } from '../types';
import { BADGES, COURSES, WEEKLY_LEADERBOARD } from '../data/eduverseData';

interface OverviewViewProps {
  user: UserProfile;
  onNavigate: (section: NavSection) => void;
}

const WEEKLY_ACTIVITY = [
  { day: 'Mon', xp: 420, minutes: 35 },
  { day: 'Tue', xp: 580, minutes: 48 },
  { day: 'Wed', xp: 340, minutes: 28 },
  { day: 'Thu', xp: 710, minutes: 55 },
  { day: 'Fri', xp: 640, minutes: 50 },
  { day: 'Sat', xp: 890, minutes: 65 },
  { day: 'Sun', xp: 520, minutes: 40 },
];

export const OverviewView: React.FC<OverviewViewProps> = ({ user, onNavigate }) => {
  const goalPct = Math.min(100, Math.round((user.dailyProgressMinutes / user.dailyGoalMinutes) * 100));
  const level = Math.floor(user.xp / 1000) + 1;
  const levelProgress = Math.round(((user.xp % 1000) / 1000) * 100);
  const recentBadges = BADGES.filter((b) => user.unlockedBadges.includes(b.id)).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#9B7BFF]/20 blur-[80px]" />
        <div className="pointer-events-none absolute right-24 bottom-0 h-40 w-40 rounded-full bg-[#56D9EE]/15 blur-[70px]" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#56D9EE]/30 bg-[#56D9EE]/10 px-3 py-1 text-xs font-medium text-[#56D9EE]">
              <Sparkles className="h-3.5 w-3.5" />
              Level {level} · {user.role}
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#F4F6FF]">
              Welcome back, <span className="neon-gradient-text">{user.name}</span>
            </h1>
            <p className="mt-1.5 text-sm text-[#F4F6FF]/70 max-w-2xl">
              You’re on a <span className="text-[#56D9EE] font-semibold">{user.streak}-day streak</span>.
              Complete {Math.max(0, user.dailyGoalMinutes - user.dailyProgressMinutes)} more minutes today to hit your daily learning goal.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('video')}
              className="neon-btn rounded-xl px-5 py-2.5 text-sm font-semibold text-[#080B16] flex items-center gap-2"
            >
              <Play className="h-4 w-4 fill-current" />
              Resume Learning
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai-tutor')}
              className="rounded-xl border border-[#9B7BFF]/40 bg-[#9B7BFF]/10 px-4 py-2.5 text-sm font-semibold text-[#F4F6FF] hover:bg-[#9B7BFF]/20 transition"
            >
              Ask AI Tutor
            </button>
          </div>
        </div>

        {/* Level XP Bar */}
        <div className="relative z-10 mt-6 pt-5 border-t border-white/10">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[#F4F6FF]/70 font-medium">Level {level} Progress</span>
            <span className="text-[#56D9EE] font-mono font-semibold">{user.xp % 1000} / 1000 XP to Level {level + 1}</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#080B16] overflow-hidden border border-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#9B7BFF] via-[#56D9EE] to-[#F17BC4] transition-all duration-500"
              style={{ width: `${levelProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {[
          { label: 'Total XP Earned', value: user.xp.toLocaleString(), sub: '+420 this week', icon: Zap, color: 'text-[#9B7BFF]', glow: 'bg-[#9B7BFF]/15' },
          { label: 'Learning Streak', value: `${user.streak} Days`, sub: 'Personal best: 21d', icon: Flame, color: 'text-[#F17BC4]', glow: 'bg-[#F17BC4]/15' },
          { label: 'Lessons Completed', value: `${user.completedLessons.length}`, sub: 'Across 4 tracks', icon: CheckCircle2, color: 'text-[#56D9EE]', glow: 'bg-[#56D9EE]/15' },
          { label: 'Skills in Progress', value: `${user.learnSkills.length}`, sub: user.learnSkills.slice(0, 2).join(', '), icon: Compass, color: 'text-[#9B7BFF]', glow: 'bg-[#9B7BFF]/15' },
          { label: 'Daily Goal', value: `${goalPct}%`, sub: `${user.dailyProgressMinutes}/${user.dailyGoalMinutes} min`, icon: Target, color: 'text-[#56D9EE]', glow: 'bg-[#56D9EE]/15' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="glass-card glass-card-hover rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#F4F6FF]/65">{stat.label}</span>
                <div className={`rounded-xl p-2 ${stat.glow}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-bold text-[#F4F6FF]">{stat.value}</p>
              <p className="mt-1 text-xs text-[#F4F6FF]/55 truncate">{stat.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts + Weekly Leaderboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Learning Progress Chart */}
        <div className="xl:col-span-7 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-lg font-bold text-[#F4F6FF] flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#56D9EE]" />
                Weekly XP & Focus Velocity
              </h2>
              <p className="text-xs text-[#F4F6FF]/60">Daily XP earned across videos, quizzes & games</p>
            </div>
            <span className="rounded-lg border border-[#56D9EE]/30 bg-[#56D9EE]/10 px-2.5 py-1 text-xs font-semibold text-[#56D9EE]">
              +18.4% vs last week
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-52 pt-4">
            {WEEKLY_ACTIVITY.map((d) => {
              const heightPct = Math.round((d.xp / 950) * 100);
              return (
                <div key={d.day} className="flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[11px] font-mono text-[#56D9EE] opacity-0 group-hover:opacity-100 transition">
                    {d.xp}
                  </span>
                  <div className="w-full max-w-[40px] flex-1 flex items-end rounded-xl bg-white/[0.03] p-1 border border-white/5">
                    <div
                      className="w-full rounded-lg bg-gradient-to-t from-[#9B7BFF] via-[#56D9EE] to-[#F17BC4] transition-all duration-500 group-hover:brightness-110"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs text-[#F4F6FF]/65 font-medium">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly Leaderboard */}
        <div className="xl:col-span-5 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#F4F6FF] flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#F17BC4]" />
              Weekly Leaderboard
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('quizverse')}
              className="text-xs text-[#56D9EE] hover:underline flex items-center gap-1"
            >
              Climb Rank <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {WEEKLY_LEADERBOARD.map((entry) => {
              const displayXp = entry.isCurrentUser ? user.xp : entry.xp;
              return (
                <div
                  key={entry.rank}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 border ${
                    entry.isCurrentUser
                      ? 'border-[#56D9EE]/40 bg-[#56D9EE]/10'
                      : 'border-white/5 bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                        entry.rank === 1
                          ? 'bg-[#F17BC4]/25 text-[#F17BC4]'
                          : entry.rank === 2
                          ? 'bg-[#56D9EE]/25 text-[#56D9EE]'
                          : 'bg-[#9B7BFF]/20 text-[#9B7BFF]'
                      }`}
                    >
                      #{entry.rank}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#F4F6FF]">
                        {entry.isCurrentUser ? user.name : entry.name}
                      </p>
                      <p className="text-[11px] text-[#F4F6FF]/55">{entry.badge}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-bold text-[#56D9EE]">{displayXp.toLocaleString()} XP</p>
                    <p className="text-[11px] text-[#F4F6FF]/50">{entry.streak}d streak</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recently Accessed & Recommended Courses + Recent Achievements */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#F4F6FF]">
              Recently Accessed & Recommended Courses
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('video')}
              className="text-xs font-medium text-[#56D9EE] hover:underline"
            >
              View All Courses
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {COURSES.slice(0, 4).map((course) => {
              const doneCount = course.lessons.filter((l) => user.completedLessons.includes(l.id)).length;
              const pct = Math.round((doneCount / course.lessons.length) * 100);
              return (
                <div
                  key={course.id}
                  onClick={() => onNavigate('video')}
                  className="cursor-pointer rounded-2xl border border-white/10 bg-[#080B16]/70 p-4 hover:border-[#56D9EE]/40 transition group"
                >
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="rounded-md bg-[#9B7BFF]/20 px-2 py-0.5 text-[#9B7BFF] font-medium">
                      {course.category}
                    </span>
                    <span className="text-[#F4F6FF]/55">{course.level}</span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#F4F6FF] group-hover:text-[#56D9EE] transition">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#F4F6FF]/55">by {course.instructor}</p>
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] text-[#F4F6FF]/60 mb-1">
                      <span>{doneCount}/{course.lessons.length} lessons</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-4 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#F4F6FF]">Recent Achievements</h2>
            <button
              type="button"
              onClick={() => onNavigate('achievements')}
              className="text-xs text-[#56D9EE] hover:underline"
            >
              All Badges
            </button>
          </div>
          <div className="space-y-3">
            {recentBadges.map((badge) => (
              <div
                key={badge.id}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#9B7BFF]/30 to-[#56D9EE]/30 border border-[#56D9EE]/30">
                  <Trophy className="h-5 w-5 text-[#56D9EE]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#F4F6FF] truncate">{badge.name}</p>
                  <p className="text-xs text-[#F4F6FF]/55 truncate">{badge.description}</p>
                </div>
                <span className="rounded-full bg-[#9B7BFF]/20 px-2 py-0.5 text-[10px] font-semibold text-[#9B7BFF]">
                  +{badge.xpBonus} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
