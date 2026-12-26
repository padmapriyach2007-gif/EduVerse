import React, { useState } from 'react';
import { Shuffle, Lock, CheckCircle2, Sparkles } from 'lucide-react';
import { AvatarConfig, DEFAULT_AVATAR_CONFIG, UserProfile } from '../types';
import { AvatarSvg } from './AvatarSvg';

interface AvatarCreatorStudioProps {
  user: UserProfile;
  initialConfig?: Partial<AvatarConfig>;
  onSaveAvatar: (config: AvatarConfig) => Promise<void>;
}

const UNLOCK_CONDITIONS: Record<string, { req: string; label: string }> = {
  ScholarGlasses: { req: 'quiz-5', label: 'Complete 5 quizzes (Quiz Regular)' },
  LightningHeadphones: { req: 'streak-7', label: 'Maintain a 7-day streak' },
  CodeNinjaHoodie: { req: 'code-25', label: 'Solve 25 coding challenges' },
  GoldenCrown: { req: 'level_10', label: 'Reach Level 10: Eduverse Legend' },
  PlatinumCrown: { req: 'platinum', label: 'Earn a Platinum Champion Medal' },
  PlatinumFireAura: { req: 'platinum', label: 'Earn a Platinum Champion Medal' },
  AchievementMedal: { req: 'any', label: 'Unlock at least 1 achievement' },
};

const SKIN_TONES = ['#FDE2C8', '#F6C6A5', '#E0A882', '#C6865C', '#8D5524', '#5C381C'];
const HAIR_COLORS = ['#1E1B4B', '#3B2F2F', '#92400E', '#D97706', '#9B7BFF', '#56D9EE', '#F17BC4'];
const CLOTH_COLORS = ['#7C3AED', '#2563EB', '#0EA5E9', '#EC4899', '#10B981', '#1E293B'];
const EYE_COLORS = ['#38BDF8', '#A78BFA', '#34D399', '#F472B6', '#1E293B'];

export const AvatarCreatorStudio: React.FC<AvatarCreatorStudioProps> = ({
  user,
  initialConfig,
  onSaveAvatar,
}) => {
  const [config, setConfig] = useState<AvatarConfig>({ ...DEFAULT_AVATAR_CONFIG, ...initialConfig });
  const [studioTab, setStudioTab] = useState<'appearance' | 'clothing' | 'accessories'>('appearance');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const userLevel = Math.floor(user.xp / 1000) + 1;
  const unlockedSet = new Set(user.unlockedBadges);

  const isUnlocked = (key: string): { ok: boolean; reason?: string } => {
    const rule = UNLOCK_CONDITIONS[key];
    if (!rule) return { ok: true };
    if (rule.req === 'level_10') return { ok: userLevel >= 10, reason: rule.label };
    if (rule.req === 'platinum') {
      return {
        ok: unlockedSet.has('platinum-daily') || unlockedSet.has('platinum-weekly'),
        reason: rule.label,
      };
    }
    if (rule.req === 'any') return { ok: unlockedSet.size > 0, reason: rule.label };
    return { ok: unlockedSet.has(rule.req), reason: rule.label };
  };

  const applyAndAutoSave = async (patch: Partial<AvatarConfig>) => {
    const next = { ...config, ...patch };
    setConfig(next);
    setSaving(true);
    try {
      await onSaveAvatar(next);
      setSavedMsg('Avatar updated & saved automatically.');
      setTimeout(() => setSavedMsg(null), 2200);
    } finally {
      setSaving(false);
    }
  };

  const randomize = async () => {
    const pickDifferent = <T,>(arr: T[], current?: T): T => {
      const pool = arr.length > 1 && current !== undefined ? arr.filter((x) => x !== current) : arr;
      return pool[Math.floor(Math.random() * pool.length)];
    };
    const clothOpts = (['T-Shirt', 'Hoodie', 'Jacket', 'StudentUniform', 'GamingJersey', 'CodeNinjaHoodie'] as const).filter(
      (k) => isUnlocked(k).ok
    );
    const accOpts = (['None', 'Glasses', 'Sunglasses', 'Headphones', 'Cap', 'Backpack', 'ScholarGlasses', 'LightningHeadphones'] as const).filter(
      (k) => isUnlocked(k).ok
    );
    const spOpts = (['None', 'SilverCrown', 'GamingWings', 'MagicalSparkles', 'FireAura', 'AchievementMedal', 'GoldenCrown', 'PlatinumCrown', 'PlatinumFireAura'] as const).filter(
      (k) => isUnlocked(k).ok
    );
    await applyAndAutoSave({
      bodyStyle: pickDifferent(['Classic', 'Athletic', 'Chibi', 'Cyber'], config.bodyStyle),
      skinTone: pickDifferent(SKIN_TONES, config.skinTone),
      faceShape: pickDifferent(['Round', 'Oval', 'Square'], config.faceShape),
      eyeStyle: pickDifferent(['Bright', 'Happy', 'Focused', 'Starry'], config.eyeStyle),
      eyeColor: pickDifferent(EYE_COLORS, config.eyeColor),
      eyebrowStyle: pickDifferent(['Natural', 'Arched', 'Bold'], config.eyebrowStyle),
      mouthStyle: pickDifferent(['Smile', 'Grin', 'Cool', 'Cheerful'], config.mouthStyle),
      hairStyle: pickDifferent(['ShortWave', 'Spiky', 'Bob', 'Curly', 'Ponytail', 'Buzz'], config.hairStyle),
      hairColor: pickDifferent(HAIR_COLORS, config.hairColor),
      clothing: pickDifferent(clothOpts, config.clothing),
      clothingColor: pickDifferent(CLOTH_COLORS, config.clothingColor),
      accessory: pickDifferent(accOpts, config.accessory),
      special: pickDifferent(spOpts, config.special),
    });
  };

  return (
    <div className="rounded-2xl border border-[#A78BFA]/30 bg-[#111827]/85 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[#F8FAFC] flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#67E8F9]" />
            Avatar Creator Studio
          </h3>
          <p className="text-sm text-[#AAB6C8]">
            Customize your character — every change saves automatically to your profile.
          </p>
        </div>

        <button
          type="button"
          onClick={randomize}
          disabled={saving}
          className="neon-btn rounded-xl px-5 py-2.5 text-sm font-bold text-[#080B16] flex items-center justify-center gap-2 shrink-0 disabled:opacity-60"
        >
          <Shuffle className="h-4 w-4" />
          {saving ? 'Updating...' : 'Randomize Avatar'}
        </button>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#4ADE80]/40 bg-[#4ADE80]/10 px-4 py-2.5 text-sm text-[#4ADE80]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-b from-[#101729] to-[#080B16] p-6">
        <div className="transition-transform duration-300 hover:scale-105">
          <AvatarSvg config={config} size={190} />
        </div>
        <p className="mt-3 text-sm text-[#CBD5E1] font-medium">
          {config.bodyStyle} · {config.clothing} · {config.accessory}
        </p>
      </div>
    </div>
  );
};
