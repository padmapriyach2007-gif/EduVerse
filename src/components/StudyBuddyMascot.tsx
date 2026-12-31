import React from 'react';

export type BuddyId = 'lumi' | 'pip' | 'nova';
export type MascotMood =
  | 'idle'
  | 'email'
  | 'password'
  | 'password-peek'
  | 'error'
  | 'success';

interface StudyBuddyMascotProps {
  buddy?: BuddyId;
  mood: MascotMood;
  /** Normalized cursor or text-tracking offset in [-1, 1] */
  lookX?: number;
  lookY?: number;
  /** 0..4 password strength power-up aura */
  powerLevel?: number;
  speech?: string;
  reduceMotion?: boolean;
}

const BUDDY_PALETTE: Record<BuddyId, { body: string; belly: string; accent: string; name: string }> = {
  lumi: { body: '#7C3AED', belly: '#EDE9FE', accent: '#67E8F9', name: 'Lumi the Owl' },
  pip: { body: '#0284C7', belly: '#E0F2FE', accent: '#A78BFA', name: 'Pip the Astro-Bot' },
  nova: { body: '#DB2777', belly: '#FCE7F3', accent: '#67E8F9', name: 'Nova the Fox' },
};

export const StudyBuddyMascot: React.FC<StudyBuddyMascotProps> = ({
  buddy = 'lumi',
  mood,
  lookX = 0,
  lookY = 0,
  powerLevel = 0,
  speech,
  reduceMotion = false,
}) => {
  const palette = BUDDY_PALETTE[buddy];
  const clampedX = Math.max(-1, Math.min(1, lookX)) * 4.5;
  const clampedY = Math.max(-1, Math.min(1, lookY)) * 3;
  const coveringEyes = mood === 'password';
  const peeking = mood === 'password-peek';
  const celebrating = mood === 'success';
  const puzzled = mood === 'error';

  return (
    <div className="flex flex-col items-center select-none" aria-live="polite">
      {/* Speech Bubble */}
      {speech && (
        <div
          className={`mb-2 max-w-xs rounded-2xl border px-3.5 py-2 text-center text-xs font-medium shadow-lg ${
            puzzled
              ? 'border-[#FB7185]/50 bg-[#FB7185]/15 text-[#FECDD3]'
              : celebrating
              ? 'border-[#4ADE80]/50 bg-[#4ADE80]/15 text-[#BBF7D0]'
              : 'border-[#67E8F9]/35 bg-[#111827]/90 text-[#F8FAFC]'
          }`}
        >
          {speech}
        </div>
      )}

      {/* Mascot + Portal SVG */}
      <div
        className={`relative flex items-center justify-center ${
          !reduceMotion && mood === 'idle' ? 'animate-float-slow' : ''
        }`}
      >
        <svg
          width="156"
          height="136"
          viewBox="0 0 160 140"
          role="img"
          aria-label={`${palette.name} mascot (${mood})`}
          className="overflow-visible"
        >
          <defs>
            <radialGradient id="buddyAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={celebrating ? '#4ADE80' : palette.accent} stopOpacity="0.45" />
              <stop offset="100%" stopColor="#080B16" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Portal Ring on Success or Power-Up Aura */}
          {(celebrating || powerLevel >= 2) && (
            <ellipse
              cx="80"
              cy="76"
              rx={celebrating ? 68 : 54 + powerLevel * 3}
              ry={celebrating ? 58 : 46 + powerLevel * 2}
              fill="url(#buddyAura)"
              stroke={celebrating ? '#67E8F9' : '#A78BFA'}
              strokeWidth={celebrating ? 2.5 : 1.5}
              strokeDasharray={celebrating ? '6 4' : undefined}
            />
          )}

          {/* Ground shadow */}
          <ellipse cx="80" cy="126" rx="40" ry="8" fill="rgba(0,0,0,0.45)" />

          {/* Ears / Antennae by Buddy */}
          {buddy === 'lumi' && (
            <g fill={palette.body} stroke="#080B16" strokeWidth="3">
              <path d="M44 40 L34 20 L56 32 Z" />
              <path d="M116 40 L126 20 L104 32 Z" />
            </g>
          )}
          {buddy === 'nova' && (
            <g fill={palette.body} stroke="#080B16" strokeWidth="3">
              <path d="M42 42 L32 16 L60 32 Z" />
              <path d="M118 42 L128 16 L100 32 Z" />
            </g>
          )}
          {buddy === 'pip' && (
            <g>
              <line x1="80" y1="28" x2="80" y2="14" stroke="#67E8F9" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="80" cy="12" r="5" fill={celebrating ? '#4ADE80' : '#67E8F9'} />
            </g>
          )}

          {/* Main Chibi Body */}
          <rect
            x="38"
            y="28"
            width="84"
            height="90"
            rx="40"
            fill={palette.body}
            stroke="#080B16"
            strokeWidth="4"
          />

          {/* Belly / Face Patch */}
          <ellipse cx="80" cy="90" rx="26" ry="22" fill={palette.belly} opacity="0.92" />

          {/* Eyes */}
          <g>
            {/* Left Eye */}
            <circle cx="62" cy="60" r="12" fill="#F8FAFC" stroke="#080B16" strokeWidth="2.5" />
            {/* Right Eye */}
            <circle cx="98" cy="60" r="12" fill="#F8FAFC" stroke="#080B16" strokeWidth="2.5" />

            {celebrating ? (
              <g stroke="#080B16" strokeWidth="3" strokeLinecap="round" fill="none">
                <path d="M55 60 Q62 52 69 60" />
                <path d="M91 60 Q98 52 105 60" />
              </g>
            ) : (
              <g>
                <circle cx={62 + clampedX} cy={60 + clampedY} r="5.5" fill="#0F172A" />
                <circle cx={98 + clampedX} cy={60 + clampedY} r="5.5" fill="#0F172A" />
                <circle cx={63.5 + clampedX} cy={58 + clampedY} r="2" fill="#67E8F9" />
                <circle cx={99.5 + clampedX} cy={58 + clampedY} r="2" fill="#67E8F9" />
              </g>
            )}
          </g>

          {/* Puzzled Brow */}
          {puzzled && (
            <g stroke="#080B16" strokeWidth="3" strokeLinecap="round">
              <line x1="52" y1="45" x2="70" y2="49" />
              <line x1="90" y1="49" x2="108" y2="44" />
              <text x="128" y="34" fill="#FB7185" fontSize="18" fontWeight="bold">?</text>
            </g>
          )}

          {/* Mouth / Beak */}
          {celebrating ? (
            <path d="M71 74 Q80 86 89 74 Z" fill="#FBBF24" stroke="#080B16" strokeWidth="2" />
          ) : puzzled ? (
            <path d="M73 79 Q80 73 87 79" stroke="#080B16" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M73 74 Q80 81 87 74" stroke="#080B16" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          )}

          {/* Paws: Idle / Covering Eyes / Peeking / Celebrating */}
          {coveringEyes && (
            <g fill={palette.belly} stroke="#080B16" strokeWidth="3">
              <ellipse cx="62" cy="60" rx="14" ry="12" />
              <ellipse cx="98" cy="60" rx="14" ry="12" />
            </g>
          )}
          {peeking && (
            <g fill={palette.belly} stroke="#080B16" strokeWidth="3">
              <ellipse cx="62" cy="60" rx="14" ry="12" />
              <ellipse cx="102" cy="74" rx="12" ry="10" />
            </g>
          )}
          {celebrating && (
            <g fill={palette.belly} stroke="#080B16" strokeWidth="3">
              <ellipse cx="32" cy="52" rx="10" ry="12" transform="rotate(-25 32 52)" />
              <ellipse cx="128" cy="52" rx="10" ry="12" transform="rotate(25 128 52)" />
            </g>
          )}
          {!coveringEyes && !peeking && !celebrating && (
            <g fill={palette.belly} stroke="#080B16" strokeWidth="3">
              <ellipse cx="44" cy="88" rx="9" ry="11" />
              <ellipse cx="116" cy="88" rx="9" ry="11" />
            </g>
          )}

          {/* Sparkles when Powered Up or Celebrating */}
          {(celebrating || powerLevel >= 3) && (
            <g fill="#67E8F9" fontSize="14">
              <text x="16" y="38">✦</text>
              <text x="132" y="46" fill="#F17BC4">✧</text>
              <text x="20" y="108" fill="#A78BFA">✦</text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
