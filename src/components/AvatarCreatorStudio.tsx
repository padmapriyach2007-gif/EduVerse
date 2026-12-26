import React, { useState } from 'react';
import {
  Undo2,
  Redo2,
  Shuffle,
  RotateCcw,
  Save,
  ZoomIn,
  ZoomOut,
  Lock,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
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
  const [history, setHistory] = useState<AvatarConfig[]>([{ ...DEFAULT_AVATAR_CONFIG, ...initialConfig }]);
  const [histIdx, setHistIdx] = useState(0);
  const [studioTab, setStudioTab] = useState<'appearance' | 'clothing' | 'accessories' | 'special'>('appearance');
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

  const updateConfig = (patch: Partial<AvatarConfig>) => {
    const next = { ...config, ...patch };
    const nextHist = [...history.slice(0, histIdx + 1), next].slice(-25);
    setConfig(next);
    setHistory(nextHist);
    setHistIdx(nextHist.length - 1);
  };

  const undo = () => {
    if (histIdx <= 0) return;
    const prevIdx = histIdx - 1;
    setHistIdx(prevIdx);
    setConfig(history[prevIdx]);
  };

  const redo = () => {
    if (histIdx >= history.length - 1) return;
    const nextIdx = histIdx + 1;
    setHistIdx(nextIdx);
    setConfig(history[nextIdx]);
  };

  const randomize = () => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const clothOpts = (['T-Shirt', 'Hoodie', 'Jacket', 'StudentUniform', 'GamingJersey', 'CodeNinjaHoodie'] as const).filter(
      (k) => isUnlocked(k).ok
    );
    const accOpts = (['None', 'Glasses', 'Sunglasses', 'Headphones', 'Cap', 'Backpack', 'ScholarGlasses', 'LightningHeadphones'] as const).filter(
      (k) => isUnlocked(k).ok
    );
    const spOpts = (['None', 'SilverCrown', 'GamingWings', 'MagicalSparkles', 'FireAura', 'AchievementMedal', 'GoldenCrown', 'PlatinumCrown', 'PlatinumFireAura'] as const).filter(
      (k) => isUnlocked(k).ok
    );
    updateConfig({
      bodyStyle: pick(['Classic', 'Athletic', 'Chibi', 'Cyber']),
      skinTone: pick(SKIN_TONES),
      faceShape: pick(['Round', 'Oval', 'Square']),
      eyeStyle: pick(['Bright', 'Happy', 'Focused', 'Starry']),
      eyeColor: pick(EYE_COLORS),
      eyebrowStyle: pick(['Natural', 'Arched', 'Bold']),
      mouthStyle: pick(['Smile', 'Grin', 'Cool', 'Cheerful']),
      hairStyle: pick(['ShortWave', 'Spiky', 'Bob', 'Curly', 'Ponytail', 'Buzz']),
      hairColor: pick(HAIR_COLORS),
      clothing: pick(clothOpts),
      clothingColor: pick(CLOTH_COLORS),
      accessory: pick(accOpts),
      special: pick(spOpts),
    });
  };

  const reset = () => {
    updateConfig(DEFAULT_AVATAR_CONFIG);
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg(null);
    try {
      await onSaveAvatar(config);
      setSavedMsg('Avatar saved and synced across Eduverse!');
      setTimeout(() => setSavedMsg(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#9B7BFF]/30 bg-[#080B16]/65 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[#F4F6FF] flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#56D9EE]" />
            Avatar Creator Studio
          </h3>
          <p className="text-[11px] text-[#F4F6FF]/60">
            Customize your character layers. Unlock exclusive gear through achievements!
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={undo} disabled={histIdx <= 0} title="Undo" className="rounded-lg border border-white/10 p-1.5 text-xs text-[#F4F6FF]/80 disabled:opacity-35 hover:border-[#56D9EE]">
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={redo} disabled={histIdx >= history.length - 1} title="Redo" className="rounded-lg border border-white/10 p-1.5 text-xs text-[#F4F6FF]/80 disabled:opacity-35 hover:border-[#56D9EE]">
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={randomize} className="rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#56D9EE] hover:border-[#56D9EE] flex items-center gap-1">
            <Shuffle className="h-3.5 w-3.5" /> Randomize
          </button>
          <button type="button" onClick={reset} className="rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#F4F6FF]/75 hover:border-[#F17BC4] flex items-center gap-1">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#56D9EE]/40 bg-[#56D9EE]/10 px-3.5 py-2 text-xs text-[#56D9EE]">
          <CheckCircle2 className="h-4 w-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Categories & Options */}
        <div className="xl:col-span-5 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'appearance', label: 'Appearance' },
              { id: 'clothing', label: 'Clothing' },
              { id: 'accessories', label: 'Accessories' },
              { id: 'special', label: 'Special' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStudioTab(t.id as typeof studioTab)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  studioTab === t.id
                    ? 'bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] text-[#080B16]'
                    : 'border border-white/10 bg-white/[0.03] text-[#F4F6FF]/70'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {studioTab === 'appearance' && (
            <div className="space-y-2.5 text-xs">
              <div>
                <span className="text-[#F4F6FF]/65 block mb-1">Body &amp; Face</span>
                <div className="grid grid-cols-2 gap-2">
                  <select value={config.bodyStyle} onChange={(e) => updateConfig({ bodyStyle: e.target.value as AvatarConfig['bodyStyle'] })} className="rounded-lg border border-white/10 bg-[#080B16] px-2.5 py-1.5 text-xs text-[#F4F6FF]">
                    {['Classic', 'Athletic', 'Chibi', 'Cyber'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                  <select value={config.faceShape} onChange={(e) => updateConfig({ faceShape: e.target.value as AvatarConfig['faceShape'] })} className="rounded-lg border border-white/10 bg-[#080B16] px-2.5 py-1.5 text-xs text-[#F4F6FF]">
                    {['Oval', 'Round', 'Square'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <span className="text-[#F4F6FF]/65 block mb-1">Skin Tone</span>
                <div className="flex gap-1.5">
                  {SKIN_TONES.map((c) => (
                    <button key={c} type="button" onClick={() => updateConfig({ skinTone: c })} className={`h-6 w-6 rounded-full border-2 ${config.skinTone === c ? 'border-[#56D9EE] scale-110' : 'border-white/20'}`} style={{ background: c }} />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[#F4F6FF]/65 block mb-1">Eyes</span>
                  <select value={config.eyeStyle} onChange={(e) => updateConfig({ eyeStyle: e.target.value as AvatarConfig['eyeStyle'] })} className="w-full rounded-lg border border-white/10 bg-[#080B16] px-2.5 py-1.5 text-xs text-[#F4F6FF]">
                    {['Bright', 'Happy', 'Focused', 'Starry'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <span className="text-[#F4F6FF]/65 block mb-1">Mouth</span>
                  <select value={config.mouthStyle} onChange={(e) => updateConfig({ mouthStyle: e.target.value as AvatarConfig['mouthStyle'] })} className="w-full rounded-lg border border-white/10 bg-[#080B16] px-2.5 py-1.5 text-xs text-[#F4F6FF]">
                    {['Smile', 'Grin', 'Cool', 'Cheerful'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[#F4F6FF]/65 block mb-1">Hairstyle</span>
                  <select value={config.hairStyle} onChange={(e) => updateConfig({ hairStyle: e.target.value as AvatarConfig['hairStyle'] })} className="w-full rounded-lg border border-white/10 bg-[#080B16] px-2.5 py-1.5 text-xs text-[#F4F6FF]">
                    {['ShortWave', 'Spiky', 'Bob', 'Curly', 'Ponytail', 'Buzz'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <span className="text-[#F4F6FF]/65 block mb-1">Eyebrows</span>
                  <select value={config.eyebrowStyle} onChange={(e) => updateConfig({ eyebrowStyle: e.target.value as AvatarConfig['eyebrowStyle'] })} className="w-full rounded-lg border border-white/10 bg-[#080B16] px-2.5 py-1.5 text-xs text-[#F4F6FF]">
                    {['Natural', 'Arched', 'Bold'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <span className="text-[#F4F6FF]/65 block mb-1">Hair Color</span>
                <div className="flex gap-1.5">
                  {HAIR_COLORS.map((c) => (
                    <button key={c} type="button" onClick={() => updateConfig({ hairColor: c })} className={`h-5 w-5 rounded-full border-2 ${config.hairColor === c ? 'border-[#56D9EE] scale-110' : 'border-white/20'}`} style={{ background: c }} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {studioTab === 'clothing' && (
            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                {(['T-Shirt', 'Hoodie', 'Jacket', 'StudentUniform', 'GamingJersey', 'CodeNinjaHoodie'] as const).map((item) => {
                  const status = isUnlocked(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={!status.ok}
                      onClick={() => updateConfig({ clothing: item })}
                      title={status.reason || item}
                      className={`rounded-xl border p-2 text-left text-[11px] transition ${
                        config.clothing === item
                          ? 'border-[#56D9EE] bg-[#56D9EE]/15 text-[#56D9EE]'
                          : status.ok
                          ? 'border-white/10 bg-white/[0.03] text-[#F4F6FF]/85'
                          : 'border-white/5 bg-white/[0.01] text-[#F4F6FF]/40 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span>{item}</span>
                        {!status.ok && <Lock className="h-3 w-3 text-[#F17BC4]" />}
                      </div>
                      {!status.ok && <span className="text-[9px] text-[#F17BC4] block mt-0.5">{status.reason}</span>}
                    </button>
                  );
                })}
              </div>
              <div>
                <span className="text-[#F4F6FF]/65 block mb-1">Outfit Color</span>
                <div className="flex gap-1.5">
                  {CLOTH_COLORS.map((c) => (
                    <button key={c} type="button" onClick={() => updateConfig({ clothingColor: c })} className={`h-5 w-5 rounded-full border-2 ${config.clothingColor === c ? 'border-[#56D9EE] scale-110' : 'border-white/20'}`} style={{ background: c }} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {studioTab === 'accessories' && (
            <div className="grid grid-cols-2 gap-2">
              {(['None', 'Glasses', 'Sunglasses', 'Headphones', 'Cap', 'Backpack', 'ScholarGlasses', 'LightningHeadphones'] as const).map((item) => {
                const status = isUnlocked(item);
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={!status.ok}
                    onClick={() => updateConfig({ accessory: item })}
                    title={status.reason || item}
                    className={`rounded-xl border p-2 text-left text-[11px] transition ${
                      config.accessory === item
                        ? 'border-[#56D9EE] bg-[#56D9EE]/15 text-[#56D9EE]'
                        : status.ok
                        ? 'border-white/10 bg-white/[0.03] text-[#F4F6FF]/85'
                        : 'border-white/5 bg-white/[0.01] text-[#F4F6FF]/40 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{item}</span>
                      {!status.ok && <Lock className="h-3 w-3 text-[#F17BC4]" />}
                    </div>
                    {!status.ok && <span className="text-[9px] text-[#F17BC4] block mt-0.5">{status.reason}</span>}
                  </button>
                );
              })}
            </div>
          )}

          {studioTab === 'special' && (
            <div className="grid grid-cols-2 gap-2">
              {(['None', 'SilverCrown', 'GamingWings', 'MagicalSparkles', 'FireAura', 'AchievementMedal', 'GoldenCrown', 'PlatinumCrown', 'PlatinumFireAura'] as const).map((item) => {
                const status = isUnlocked(item);
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={!status.ok}
                    onClick={() => updateConfig({ special: item })}
                    title={status.reason || item}
                    className={`rounded-xl border p-2 text-left text-[11px] transition ${
                      config.special === item
                        ? 'border-[#56D9EE] bg-[#56D9EE]/15 text-[#56D9EE]'
                        : status.ok
                        ? 'border-white/10 bg-white/[0.03] text-[#F4F6FF]/85'
                        : 'border-white/5 bg-white/[0.01] text-[#F4F6FF]/40 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{item}</span>
                      {!status.ok && <Lock className="h-3 w-3 text-[#F17BC4]" />}
                    </div>
                    {!status.ok && <span className="text-[9px] text-[#F17BC4] block mt-0.5">{status.reason}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Center: Live Layered Preview */}
        <div className="xl:col-span-4 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-b from-[#101629] to-[#080B16] p-4">
          <AvatarSvg config={config} size={175} />
          <div className="mt-3 flex items-center gap-2">
            {(['Front', 'Wave', 'Victory'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => updateConfig({ pose: p })}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold border ${
                  config.pose === p ? 'border-[#56D9EE] text-[#56D9EE] bg-[#56D9EE]/10' : 'border-white/10 text-[#F4F6FF]/60'
                }`}
              >
                {p}
              </button>
            ))}
            <button type="button" onClick={() => updateConfig({ zoom: Math.max(0.85, Number((config.zoom - 0.1).toFixed(2))) })} className="rounded-lg border border-white/10 p-1 text-[#F4F6FF]/70 hover:text-[#56D9EE]" title="Zoom out">
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button type="button" onClick={() => updateConfig({ zoom: Math.min(1.25, Number((config.zoom + 0.1).toFixed(2))) })} className="rounded-lg border border-white/10 p-1 text-[#F4F6FF]/70 hover:text-[#56D9EE]" title="Zoom in">
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Outfit Summary & Save Avatar */}
        <div className="xl:col-span-3 rounded-2xl border border-white/10 bg-[#080B16]/75 p-4 space-y-3 text-xs">
          <p className="font-display font-bold text-[#F4F6FF]">Character Summary</p>
          <div className="space-y-1.5 text-[11px] text-[#F4F6FF]/75">
            <div>Body: <span className="text-[#56D9EE]">{config.bodyStyle}</span></div>
            <div>Hair: <span className="text-[#56D9EE]">{config.hairStyle}</span></div>
            <div>Outfit: <span className="text-[#56D9EE]">{config.clothing}</span></div>
            <div>Accessory: <span className="text-[#56D9EE]">{config.accessory}</span></div>
            <div>Special: <span className="text-[#9B7BFF]">{config.special}</span></div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="neon-btn w-full rounded-xl py-2 text-xs font-semibold text-[#080B16] flex items-center justify-center gap-1.5"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Avatar'}
          </button>
        </div>
      </div>
    </div>
  );
};
