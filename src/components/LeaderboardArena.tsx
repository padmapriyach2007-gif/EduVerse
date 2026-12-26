import React, { useEffect, useState } from 'react';
import { Crown, Flame, Sparkles, Timer, Trophy, Zap, Award } from 'lucide-react';
import { UserProfile } from '../types';
import { AvatarSvg } from './AvatarSvg';

interface LeaderboardArenaProps {
  user: UserProfile;
}

interface Competitor {
  id: string;
  name: string;
  isBot: boolean;
  level: number;
  title: string;
  dailyXp: number;
  weeklyXp: number;
  medals: string[];
  achievements: string[];
  colors: [string, string];
}

const SIMULATED_BOTS: Competitor[] = [
  {
    id: 'bot-arjun',
    name: 'Arjun Patel',
    isBot: true,
    level: 7,
    title: 'Tech Innovator',
    dailyXp: 420,
    weeklyXp: 6420,
    medals: ['🥇', '🥈', '🏆'],
    achievements: ['QuizVerse Ace (Epic)', 'Algorithm Tactician (Epic)', 'Polymath Scholar (Legendary)'],
    colors: ['#56D9EE', '#9B7BFF'],
  },
  {
    id: 'bot-maya',
    name: 'Maya Lin',
    isBot: true,
    level: 6,
    title: 'Quiz Challenger',
    dailyXp: 360,
    weeklyXp: 5890,
    medals: ['🥈', '🥉', '🎨'],
    achievements: ['Web Architect (Rare)', 'Creative Builder (Epic)', 'Peer Mentor (Epic)'],
    colors: ['#F17BC4', '#9B7BFF'],
  },
  {
    id: 'bot-sofia',
    name: 'Sofia Alvarez',
    isBot: true,
    level: 5,
    title: 'Code Explorer',
    dailyXp: 290,
    weeklyXp: 4310,
    medals: ['🥉', '💻'],
    achievements: ['Code Ninja (Rare)', 'Archive Scholar (Rare)', 'Community Catalyst (Rare)'],
    colors: ['#9B7BFF', '#56D9EE'],
  },
  {
    id: 'bot-devon',
    name: 'Devon Brooks',
    isBot: true,
    level: 4,
    title: 'Skill Builder',
    dailyXp: 210,
    weeklyXp: 3740,
    medals: ['✨', '📖'],
    achievements: ['Hello World (Common)', 'Lesson Sprinter (Rare)', 'Peer Connector (Rare)'],
    colors: ['#34D399', '#56D9EE'],
  },
];

function CartoonAvatar({ c1, c2, fire }: { c1: string; c2: string; fire?: boolean }) {
  const gradId = `av-${c1.slice(1)}-${c2.slice(1)}`;
  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 80 80"
      className={`mx-auto transition-transform duration-300 group-hover:-translate-y-1 ${
        fire ? 'drop-shadow-[0_0_16px_rgba(251,146,60,0.85)]' : 'drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]'
      }`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#${gradId})`} opacity="0.22" stroke={c1} strokeWidth="2" />
      <path d="M22 66c2-11 10-16 18-16s16 5 18 16" fill={`url(#${gradId})`} />
      <circle cx="40" cy="34" r="15" fill="#FDE68A" />
      <path d="M25 32c2-10 10-14 15-14s13 4 15 14c-4-4-9-5-15-5s-11 1-15 5z" fill="#1E1B4B" />
      <rect x="28" y="30" width="10" height="7" rx="3" fill="#080B16" stroke="#56D9EE" strokeWidth="1.5" />
      <rect x="42" y="30" width="10" height="7" rx="3" fill="#080B16" stroke="#56D9EE" strokeWidth="1.5" />
      <line x1="38" y1="33" x2="42" y2="33" stroke="#56D9EE" strokeWidth="1.5" />
      <path d="M35 42q5 4 10 0" stroke="#080B16" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function getResetCountdown(mode: 'daily' | 'weekly'): string {
  const now = new Date();
  if (mode === 'daily') {
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const diff = Math.max(0, tomorrow.getTime() - now.getTime());
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
  }
  const nextMon = new Date(now);
  const daysUntilMon = (8 - now.getDay()) % 7 || 7;
  nextMon.setDate(now.getDate() + daysUntilMon);
  nextMon.setHours(0, 0, 0, 0);
  const diff = Math.max(0, nextMon.getTime() - now.getTime());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
}

export const LeaderboardArena: React.FC<LeaderboardArenaProps> = ({ user }) => {
  const [mode, setMode] = useState<'daily' | 'weekly'>('daily');
  const [countdown, setCountdown] = useState(() => getResetCountdown('daily'));

  useEffect(() => {
    setCountdown(getResetCountdown(mode));
    const timer = setInterval(() => setCountdown(getResetCountdown(mode)), 30000);
    return () => clearInterval(timer);
  }, [mode]);

  const userDailyXp = Math.min(user.xp, Math.max(0, user.dailyProgressMinutes * 15));
  const userWeeklyXp = user.xp;
  const userScore = mode === 'daily' ? userDailyXp : userWeeklyXp;
  const maxBotScore = Math.max(...SIMULATED_BOTS.map((b) => (mode === 'daily' ? b.dailyXp : b.weeklyXp)));
  const fireMode = userScore > maxBotScore;

  const userLevel = Math.floor(user.xp / 1000) + 1;
  const allEntries: Competitor[] = [
    ...SIMULATED_BOTS,
    {
      id: user.id,
      name: `${user.name} (You)`,
      isBot: false,
      level: userLevel,
      title: fireMode ? 'Platinum Legend' : user.role,
      dailyXp: userDailyXp,
      weeklyXp: userWeeklyXp,
      medals: fireMode ? ['💠', '👑'] : user.unlockedBadges.length > 0 ? ['🏆'] : [],
      achievements: user.unlockedBadges.slice(0, 3),
      colors: ['#9B7BFF', '#56D9EE'] as [string, string],
    },
  ].sort((a, b) => {
    const ax = mode === 'daily' ? a.dailyXp : a.weeklyXp;
    const bx = mode === 'daily' ? b.dailyXp : b.weeklyXp;
    return bx - ax;
  });

  const myIndex = allEntries.findIndex((e) => !e.isBot);
  const above = myIndex > 0 ? allEntries[myIndex - 1] : null;
  const aboveXp = above ? (mode === 'daily' ? above.dailyXp : above.weeklyXp) : userScore;
  const xpToOvertake = above ? Math.max(1, aboveXp - userScore + 1) : 0;
  const overtakePct = above ? Math.min(98, Math.round((userScore / Math.max(1, aboveXp)) * 100)) : 100;

  const first = allEntries[0];
  const second = allEntries[1];
  const third = allEntries[2];

  const podiumSlots = [
    { entry: second, rank: 2, medal: '🥈', height: 'h-28', border: 'border-slate-300/60', bg: 'from-slate-300/20 to-[#101629]/90', text: 'text-slate-200', topMargin: 'mt-8' },
    { entry: first, rank: 1, medal: fireMode && !first.isBot ? '💠 👑' : '👑 🥇', height: 'h-40', border: fireMode && !first.isBot ? 'border-orange-400' : 'border-amber-400/70', bg: fireMode && !first.isBot ? 'from-orange-500/35 to-[#101629]/95' : 'from-amber-400/25 to-[#101629]/95', text: fireMode && !first.isBot ? 'text-orange-300' : 'text-amber-300', topMargin: 'mt-0' },
    { entry: third, rank: 3, medal: '🥉', height: 'h-24', border: 'border-amber-600/60', bg: 'from-amber-600/20 to-[#101629]/90', text: 'text-amber-500', topMargin: 'mt-12' },
  ];

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-bold text-[#F4F6FF] flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-300" />
            3D Gaming Champions Podium
          </h3>
          <p className="text-xs text-[#F4F6FF]/60 flex items-center gap-2 mt-1">
            <Timer className="h-3.5 w-3.5 text-[#56D9EE]" />
            Resets in <span className="font-mono text-[#56D9EE] font-semibold">{countdown}</span>
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#080B16]/80 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setMode('daily')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
              mode === 'daily'
                ? 'bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] text-[#080B16]'
                : 'text-[#F4F6FF]/70 hover:text-[#F4F6FF]'
            }`}
          >
            ⚡ Daily Champions
          </button>
          <button
            type="button"
            onClick={() => setMode('weekly')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
              mode === 'weekly'
                ? 'bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] text-[#080B16]'
                : 'text-[#F4F6FF]/70 hover:text-[#F4F6FF]'
            }`}
          >
            🏆 Weekly Champions
          </button>
        </div>
      </div>

      {/* DEFEAT THE CHAMPIONS / FIRE MODE Banner */}
      {fireMode ? (
        <div className="rounded-2xl border border-orange-400/60 bg-gradient-to-r from-orange-500/20 via-amber-400/15 to-[#F17BC4]/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_0_28px_rgba(251,146,60,0.28)]">
          <div className="flex items-center gap-3">
            <Flame className="h-6 w-6 text-orange-400 animate-pulse" />
            <div>
              <p className="font-display text-sm font-extrabold text-amber-300 tracking-wide">
                🔥 FIRE MODE ACTIVE — YOU ARE UNSTOPPABLE!
              </p>
              <p className="text-xs text-[#F4F6FF]/85">
                Platinum Champion Medal unlocked! You defeated every Practice Competitor (+1,000 Bonus XP).
              </p>
            </div>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-[#56D9EE] border border-[#56D9EE]/40">
            💠 Platinum Legend
          </span>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#9B7BFF]/30 bg-[#080B16]/75 p-4 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#F4F6FF] flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-[#56D9EE]" />
              XP TO OVERTAKE:{' '}
              {above ? (
                <span className="text-[#56D9EE]">
                  You need {xpToOvertake.toLocaleString()} XP to overtake #{myIndex} {above.name}!
                </span>
              ) : (
                <span className="text-amber-300">You are #1!</span>
              )}
            </span>
            <span className="text-[#F17BC4] font-medium">
              DEFEAT THE CHAMPIONS: Beat {maxBotScore.toLocaleString()} XP for 💠 Platinum (+1,000 XP)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] transition-all duration-500"
              style={{ width: `${overtakePct}%` }}
            />
          </div>
        </div>
      )}

      {/* 3D Cartoon Winner Podium */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-4">
        {podiumSlots.map(({ entry, rank, medal, height, border, bg, text, topMargin }) => {
          const xpVal = mode === 'daily' ? entry.dailyXp : entry.weeklyXp;
          const isUserFire = fireMode && !entry.isBot;
          return (
            <div key={entry.id} className={`group text-center ${topMargin}`}>
              <div className="text-xl mb-1">{isUserFire ? `🔥 ${medal}` : medal}</div>
              {!entry.isBot && user.settings.avatarConfig ? (
                <AvatarSvg config={user.settings.avatarConfig} size={74} className="mx-auto" />
              ) : (
                <CartoonAvatar c1={entry.colors[0]} c2={entry.colors[1]} fire={isUserFire} />
              )}
              <div className="mt-2 flex items-center justify-center gap-1.5">
                <span className="font-display text-sm font-bold text-[#F4F6FF]">{entry.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    entry.isBot ? 'bg-[#9B7BFF]/20 text-[#9B7BFF]' : 'bg-[#56D9EE]/20 text-[#56D9EE]'
                  }`}
                >
                  {entry.isBot ? 'BOT' : 'YOU'}
                </span>
              </div>
              <p className="text-xs text-[#56D9EE] font-mono">
                Lv.{entry.level} · {xpVal.toLocaleString()} XP
              </p>
              <div
                className={`${height} mt-3 rounded-t-2xl rounded-b-lg border-2 ${border} bg-gradient-to-b ${bg} flex flex-col items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-[1.02]`}
              >
                <span className={`font-display text-3xl font-extrabold ${text}`}>#{rank}</span>
                <span className="text-[11px] text-[#F4F6FF]/60">{entry.title}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Remaining Community Participants */}
      <div className="space-y-3 pt-2">
        <h4 className="font-display text-sm font-bold text-[#F4F6FF]/85 flex items-center gap-2">
          <Award className="h-4 w-4 text-[#9B7BFF]" />
          Community Participants
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {allEntries.slice(3).map((entry, idx) => {
            const xpVal = mode === 'daily' ? entry.dailyXp : entry.weeklyXp;
            return (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080B16]/75 p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-display text-lg font-extrabold text-[#9B7BFF]">#{idx + 4}</span>
                  <div className="scale-75 -mx-2">
                    {!entry.isBot && user.settings.avatarConfig ? (
                      <AvatarSvg config={user.settings.avatarConfig} size={68} />
                    ) : (
                      <CartoonAvatar c1={entry.colors[0]} c2={entry.colors[1]} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#F4F6FF] truncate">{entry.name}</span>
                      <span className="rounded-full bg-[#9B7BFF]/20 px-2 py-0.5 text-[10px] font-semibold text-[#9B7BFF]">
                        {entry.isBot ? 'BOT · Practice' : 'Real Student'}
                      </span>
                    </div>
                    <p className="text-xs text-[#F4F6FF]/60">
                      Lv.{entry.level} · {entry.title} · {entry.medals.join(' ')}
                    </p>
                    <p className="text-[11px] text-[#56D9EE] truncate">
                      🏅 {entry.achievements.slice(0, 3).join(' · ') || 'No badges yet'}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#56D9EE] shrink-0">
                  {xpVal.toLocaleString()} XP
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
