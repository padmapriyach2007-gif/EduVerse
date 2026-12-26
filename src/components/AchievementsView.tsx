import React from 'react';
import { Trophy, Lock, Sparkles, Flame, Zap } from 'lucide-react';
import { UserProfile } from '../types';
import { BADGES } from '../data/eduverseData';

interface AchievementsViewProps {
  user: UserProfile;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({ user }) => {
  const unlockedCount = BADGES.filter((b) => user.unlockedBadges.includes(b.id)).length;
  const level = Math.floor(user.xp / 1000) + 1;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="rounded-xl bg-[#9B7BFF]/20 p-3 text-[#9B7BFF]">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-[#F4F6FF]/60">Current Rank</p>
            <p className="font-display text-xl font-bold text-[#F4F6FF]">Level {level}</p>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="rounded-xl bg-[#56D9EE]/20 p-3 text-[#56D9EE]">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-[#F4F6FF]/60">Badges Unlocked</p>
            <p className="font-display text-xl font-bold text-[#F4F6FF]">
              {unlockedCount} / {BADGES.length}
            </p>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="rounded-xl bg-[#F17BC4]/20 p-3 text-[#F17BC4]">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-[#F4F6FF]/60">Active Streak</p>
            <p className="font-display text-xl font-bold text-[#F4F6FF]">{user.streak} Days</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {BADGES.map((badge) => {
          const unlocked = user.unlockedBadges.includes(badge.id);
          return (
            <div
              key={badge.id}
              className={`glass-card rounded-2xl p-6 border transition ${
                unlocked
                  ? 'border-[#56D9EE]/45 shadow-[0_0_24px_rgba(86,217,238,0.12)]'
                  : 'border-white/10 opacity-65'
              }`}
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                    unlocked
                      ? 'bg-gradient-to-br from-[#9B7BFF]/30 to-[#56D9EE]/30 text-[#56D9EE]'
                      : 'bg-white/5 text-[#F4F6FF]/40'
                  }`}
                >
                  {unlocked ? <Trophy className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                </div>
                <span className="rounded-full bg-[#9B7BFF]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#9B7BFF]">
                  {badge.rarity}
                </span>
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-[#F4F6FF]">{badge.name}</h3>
              <p className="mt-1 text-xs text-[#F4F6FF]/65">{badge.description}</p>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-[#56D9EE] font-mono flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" /> +{badge.xpBonus} XP
                </span>
                <span className={unlocked ? 'text-[#56D9EE] font-semibold' : 'text-[#F4F6FF]/45'}>
                  {unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
