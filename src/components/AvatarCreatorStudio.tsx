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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        {/* Centered Large Live Avatar Preview */}
        <div className="xl:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-b from-[#101729] to-[#080B16] p-6">
          <div className="transition-transform duration-300 hover:scale-105">
            <AvatarSvg config={config} size={190} />
          </div>
          <p className="mt-3 text-sm text-[#CBD5E1] font-medium">
            {config.bodyStyle} · {config.clothing} · {config.accessory}
          </p>
        </div>

        {/* 3 Organized Customization Tabs */}
        <div className="xl:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'appearance', label: 'Appearance' },
              { id: 'clothing', label: 'Clothing' },
              { id: 'accessories', label: 'Accessories' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStudioTab(t.id as typeof studioTab)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  studioTab === t.id
                    ? 'bg-gradient-to-r from-[#A78BFA] to-[#67E8F9] text-[#080B16]'
                    : 'border border-white/10 bg-[#101729] text-[#CBD5E1] hover:text-[#F8FAFC]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {studioTab === 'appearance' && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-[#CBD5E1] mb-1">Body Style</label>
                  <select value={config.bodyStyle} onChange={(e) => applyAndAutoSave({ bodyStyle: e.target.value as AvatarConfig['bodyStyle'] })} className="w-full rounded-xl border border-white/10 bg-[#101729] px-3 py-2 text-sm text-[#F8FAFC]">
                    {['Classic', 'Athletic', 'Chibi', 'Cyber'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#CBD5E1] mb-1">Face Shape</label>
                  <select value={config.faceShape} onChange={(e) => applyAndAutoSave({ faceShape: e.target.value as AvatarConfig['faceShape'] })} className="w-full rounded-xl border border-white/10 bg-[#101729] px-3 py-2 text-sm text-[#F8FAFC]">
                    {['Oval', 'Round', 'Square'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#CBD5E1] mb-1">Eye Style</label>
                  <select value={config.eyeStyle} onChange={(e) => applyAndAutoSave({ eyeStyle: e.target.value as AvatarConfig['eyeStyle'] })} className="w-full rounded-xl border border-white/10 bg-[#101729] px-3 py-2 text-sm text-[#F8FAFC]">
                    {['Bright', 'Happy', 'Focused', 'Starry'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#CBD5E1] mb-1">Mouth Style</label>
                  <select value={config.mouthStyle} onChange={(e) => applyAndAutoSave({ mouthStyle: e.target.value as AvatarConfig['mouthStyle'] })} className="w-full rounded-xl border border-white/10 bg-[#101729] px-3 py-2 text-sm text-[#F8FAFC]">
                    {['Smile', 'Grin', 'Cool', 'Cheerful'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#CBD5E1] mb-1">Hairstyle</label>
                  <select value={config.hairStyle} onChange={(e) => applyAndAutoSave({ hairStyle: e.target.value as AvatarConfig['hairStyle'] })} className="w-full rounded-xl border border-white/10 bg-[#101729] px-3 py-2 text-sm text-[#F8FAFC]">
                    {['ShortWave', 'Spiky', 'Bob', 'Curly', 'Ponytail', 'Buzz'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#CBD5E1] mb-1">Eyebrows</label>
                  <select value={config.eyebrowStyle} onChange={(e) => applyAndAutoSave({ eyebrowStyle: e.target.value as AvatarConfig['eyebrowStyle'] })} className="w-full rounded-xl border border-white/10 bg-[#101729] px-3 py-2 text-sm text-[#F8FAFC]">
                    {['Natural', 'Arched', 'Bold'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap gap-6 pt-1">
                <div>
                  <span className="text-sm text-[#CBD5E1] block mb-1.5">Skin Tone</span>
                  <div className="flex gap-2">
                    {SKIN_TONES.map((c) => (
                      <button key={c} type="button" onClick={() => applyAndAutoSave({ skinTone: c })} className={`h-7 w-7 rounded-full border-2 transition ${config.skinTone === c ? 'border-[#67E8F9] scale-110' : 'border-white/20'}`} style={{ background: c }} />
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-sm text-[#CBD5E1] block mb-1.5">Hair Colour</span>
                  <div className="flex gap-2">
                    {HAIR_COLORS.map((c) => (
                      <button key={c} type="button" onClick={() => applyAndAutoSave({ hairColor: c })} className={`h-7 w-7 rounded-full border-2 transition ${config.hairColor === c ? 'border-[#67E8F9] scale-110' : 'border-white/20'}`} style={{ background: c }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {studioTab === 'clothing' && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {(['T-Shirt', 'Hoodie', 'Jacket', 'StudentUniform', 'GamingJersey', 'CodeNinjaHoodie'] as const).map((item) => {
                  const status = isUnlocked(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={!status.ok}
                      onClick={() => applyAndAutoSave({ clothing: item })}
                      title={status.reason || item}
                      className={`rounded-xl border p-3 text-left text-sm transition ${
                        config.clothing === item
                          ? 'border-[#67E8F9] bg-[#67E8F9]/15 text-[#67E8F9]'
                          : status.ok
                          ? 'border-white/10 bg-[#101729] text-[#F8FAFC]'
                          : 'border-white/5 bg-[#101729]/40 text-[#AAB6C8]/50 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span>{item}</span>
                        {!status.ok && <Lock className="h-3.5 w-3.5 text-[#F17BC4]" />}
                      </div>
                      {!status.ok && <span className="text-xs text-[#F17BC4] block mt-1">{status.reason}</span>}
                    </button>
                  );
                })}
              </div>
              <div>
                <span className="text-sm text-[#CBD5E1] block mb-1.5">Outfit Colour</span>
                <div className="flex gap-2">
                  {CLOTH_COLORS.map((c) => (
                    <button key={c} type="button" onClick={() => applyAndAutoSave({ clothingColor: c })} className={`h-7 w-7 rounded-full border-2 ${config.clothingColor === c ? 'border-[#67E8F9] scale-110' : 'border-white/20'}`} style={{ background: c }} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {studioTab === 'accessories' && (
            <div className="space-y-4">
              <div>
                <span className="text-sm text-[#CBD5E1] block mb-2">Gear &amp; Eyewear</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(['None', 'Glasses', 'Sunglasses', 'Headphones', 'Cap', 'Backpack', 'ScholarGlasses', 'LightningHeadphones'] as const).map((item) => {
                    const status = isUnlocked(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        disabled={!status.ok}
                        onClick={() => applyAndAutoSave({ accessory: item })}
                        title={status.reason || item}
                        className={`rounded-xl border p-2.5 text-left text-sm transition ${
                          config.accessory === item
                            ? 'border-[#67E8F9] bg-[#67E8F9]/15 text-[#67E8F9]'
                            : status.ok
                            ? 'border-white/10 bg-[#101729] text-[#F8FAFC]'
                            : 'border-white/5 bg-[#101729]/40 text-[#AAB6C8]/50 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span className="truncate">{item}</span>
                          {!status.ok && <Lock className="h-3.5 w-3.5 text-[#F17BC4] shrink-0" />}
                        </div>
                        {!status.ok && <span className="text-xs text-[#F17BC4] block mt-0.5">{status.reason}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="text-sm text-[#CBD5E1] block mb-2">Special Rewards &amp; Auras</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(['None', 'SilverCrown', 'GamingWings', 'MagicalSparkles', 'FireAura', 'AchievementMedal', 'GoldenCrown', 'PlatinumCrown', 'PlatinumFireAura'] as const).map((item) => {
                    const status = isUnlocked(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        disabled={!status.ok}
                        onClick={() => applyAndAutoSave({ special: item })}
                        title={status.reason || item}
                        className={`rounded-xl border p-2.5 text-left text-sm transition ${
                          config.special === item
                            ? 'border-[#A78BFA] bg-[#A78BFA]/20 text-[#A78BFA]'
                            : status.ok
                            ? 'border-white/10 bg-[#101729] text-[#F8FAFC]'
                            : 'border-white/5 bg-[#101729]/40 text-[#AAB6C8]/50 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span className="truncate">{item}</span>
                          {!status.ok && <Lock className="h-3.5 w-3.5 text-[#F17BC4] shrink-0" />}
                        </div>
                        {!status.ok && <span className="text-xs text-[#F17BC4] block mt-0.5">{status.reason}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
