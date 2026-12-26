import React from 'react';
import { AvatarConfig, DEFAULT_AVATAR_CONFIG } from '../types';

interface AvatarSvgProps {
  config?: Partial<AvatarConfig>;
  size?: number;
  className?: string;
}

export const AvatarSvg: React.FC<AvatarSvgProps> = ({ config, size = 120, className = '' }) => {
  const c: AvatarConfig = { ...DEFAULT_AVATAR_CONFIG, ...config };
  const bodyScale = c.bodyStyle === 'Athletic' ? 1.08 : c.bodyStyle === 'Chibi' ? 0.92 : 1;
  const headRy = c.faceShape === 'Round' ? 22 : c.faceShape === 'Square' ? 21 : 23;
  const headRx = c.faceShape === 'Round' ? 22 : c.faceShape === 'Square' ? 21 : 20;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="avAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={c.special === 'PlatinumFireAura' ? '#67E8F9' : '#FB923C'} stopOpacity="0.45" />
          <stop offset="100%" stopColor="#080B16" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Special Background Layer: Aura & Wings */}
      {(c.special === 'FireAura' || c.special === 'PlatinumFireAura') && (
        <g>
          <circle cx="70" cy="72" r="64" fill="url(#avAura)" />
          <path
            d="M28 112 Q18 75 42 52 Q36 32 58 24 Q70 8 82 24 Q104 32 98 52 Q122 75 112 112 Z"
            fill={c.special === 'PlatinumFireAura' ? 'rgba(103,232,249,0.22)' : 'rgba(251,146,60,0.26)'}
            stroke={c.special === 'PlatinumFireAura' ? '#67E8F9' : '#FB923C'}
            strokeWidth="1.5"
          />
        </g>
      )}
      {c.special === 'GamingWings' && (
        <g fill="rgba(155,123,255,0.28)" stroke="#56D9EE" strokeWidth="1.5">
          <path d="M44 88 L12 62 L18 92 L38 102 Z" />
          <path d="M96 88 L128 62 L122 92 L102 102 Z" />
        </g>
      )}
      {c.accessory === 'Backpack' && (
        <rect x="40" y="84" width="60" height="34" rx="10" fill="#334155" stroke="#56D9EE" strokeWidth="1.5" />
      )}

      {/* Main Scaled & Posed Character */}
      <g transform={`translate(70, 74) scale(${c.zoom * bodyScale}) translate(-70, -74)`}>
        {/* Torso & Clothing */}
        {c.clothing === 'CodeNinjaHoodie' ? (
          <path d="M36 128 C38 98, 50 90, 70 90 C90 90, 102 98, 104 128 Z" fill="#0F172A" stroke="#56D9EE" strokeWidth="2" />
        ) : c.clothing === 'Jacket' ? (
          <g>
            <path d="M36 128 C38 98, 50 90, 70 90 C90 90, 102 98, 104 128 Z" fill={c.clothingColor} />
            <path d="M62 92 L70 128 L78 92 Z" fill="#0F172A" />
          </g>
        ) : c.clothing === 'StudentUniform' ? (
          <g>
            <path d="M36 128 C38 98, 50 90, 70 90 C90 90, 102 98, 104 128 Z" fill="#1E293B" />
            <path d="M60 90 L70 108 L80 90 Z" fill="#F8FAFC" />
            <path d="M68 96 L72 96 L71 116 L69 116 Z" fill="#9B7BFF" />
          </g>
        ) : (
          <path d="M36 128 C38 98, 50 90, 70 90 C90 90, 102 98, 104 128 Z" fill={c.clothingColor} />
        )}

        {/* Pose Arms */}
        {c.pose === 'Wave' && (
          <path d="M98 102 Q116 86 112 68" stroke={c.skinTone} strokeWidth="8" strokeLinecap="round" fill="none" />
        )}
        {c.pose === 'Victory' && (
          <>
            <path d="M42 102 Q24 84 28 66" stroke={c.skinTone} strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M98 102 Q116 84 112 66" stroke={c.skinTone} strokeWidth="8" strokeLinecap="round" fill="none" />
          </>
        )}

        {/* Neck & Head */}
        <rect x="63" y="76" width="14" height="18" rx="6" fill={c.skinTone} />
        <ellipse
          cx="70"
          cy="58"
          rx={headRx}
          ry={headRy}
          fill={c.skinTone}
          stroke={c.bodyStyle === 'Cyber' ? '#56D9EE' : 'none'}
          strokeWidth={c.bodyStyle === 'Cyber' ? 1.5 : 0}
        />

        {/* Hair Back / Base */}
        {c.hairStyle === 'Bob' && (
          <path d="M46 58 Q46 30 70 30 Q94 30 94 58 L96 74 L86 70 L86 52 Q70 46 54 52 L54 70 L44 74 Z" fill={c.hairColor} />
        )}
        {c.hairStyle === 'Ponytail' && (
          <>
            <circle cx="94" cy="48" r="10" fill={c.hairColor} />
            <path d="M48 54 Q50 32 70 32 Q90 32 92 54 Q76 44 48 54 Z" fill={c.hairColor} />
          </>
        )}
        {c.hairStyle === 'Spiky' && (
          <path d="M46 54 L42 36 L56 42 L64 24 L74 38 L86 24 L90 42 L100 36 L94 54 Q70 44 46 54 Z" fill={c.hairColor} />
        )}
        {c.hairStyle === 'Curly' && (
          <g fill={c.hairColor}>
            <circle cx="54" cy="42" r="10" />
            <circle cx="70" cy="36" r="11" />
            <circle cx="86" cy="42" r="10" />
          </g>
        )}
        {(c.hairStyle === 'ShortWave' || c.hairStyle === 'Buzz') && (
          <path
            d={
              c.hairStyle === 'Buzz'
                ? 'M49 52 Q52 34 70 34 Q88 34 91 52 Q70 44 49 52 Z'
                : 'M47 54 Q48 30 70 30 Q92 30 93 54 Q80 42 70 45 Q58 42 47 54 Z'
            }
            fill={c.hairColor}
          />
        )}

        {/* Eyebrows */}
        <g stroke="#1E1B4B" strokeWidth={c.eyebrowStyle === 'Bold' ? 2.8 : 1.8} strokeLinecap="round" fill="none">
          <path d={c.eyebrowStyle === 'Arched' ? 'M54 48 Q60 44 65 48' : 'M54 47 L65 47'} />
          <path d={c.eyebrowStyle === 'Arched' ? 'M75 48 Q80 44 86 48' : 'M75 47 L86 47'} />
        </g>

        {/* Eyes */}
        {c.eyeStyle === 'Happy' ? (
          <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none">
            <path d="M55 56 Q60 51 65 56" />
            <path d="M75 56 Q80 51 85 56" />
          </g>
        ) : (
          <g>
            <circle cx="60" cy="56" r={c.eyeStyle === 'Focused' ? 3.2 : 4} fill={c.eyeColor} />
            <circle cx="80" cy="56" r={c.eyeStyle === 'Focused' ? 3.2 : 4} fill={c.eyeColor} />
            <circle cx="61" cy="54.8" r="1.3" fill="#FFFFFF" />
            <circle cx="81" cy="54.8" r="1.3" fill="#FFFFFF" />
            {c.eyeStyle === 'Starry' && (
              <>
                <text x="57" y="59" fontSize="6" fill="#FFFFFF">✦</text>
                <text x="77" y="59" fontSize="6" fill="#FFFFFF">✦</text>
              </>
            )}
          </g>
        )}

        {/* Mouth */}
        {c.mouthStyle === 'Grin' ? (
          <path d="M62 67 Q70 75 78 67 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
        ) : c.mouthStyle === 'Cool' ? (
          <line x1="63" y1="69" x2="77" y2="67" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M62 67 Q70 74 78 67" stroke="#0F172A" strokeWidth="2" fill="none" strokeLinecap="round" />
        )}

        {/* Accessories */}
        {(c.accessory === 'Glasses' || c.accessory === 'ScholarGlasses' || c.accessory === 'Sunglasses') && (
          <g
            fill={c.accessory === 'Sunglasses' ? 'rgba(15,23,42,0.85)' : 'rgba(86,217,238,0.12)'}
            stroke={c.accessory === 'ScholarGlasses' ? '#FBBF24' : '#56D9EE'}
            strokeWidth="1.8"
          >
            <rect x="52" y="50" width="15" height="11" rx="3" />
            <rect x="73" y="50" width="15" height="11" rx="3" />
            <line x1="67" y1="55" x2="73" y2="55" />
          </g>
        )}
        {(c.accessory === 'Headphones' || c.accessory === 'LightningHeadphones') && (
          <g>
            <path
              d="M46 56 A24 24 0 0 1 94 56"
              fill="none"
              stroke={c.accessory === 'LightningHeadphones' ? '#FBBF24' : '#9B7BFF'}
              strokeWidth="4"
            />
            <rect x="42" y="50" width="7" height="15" rx="3" fill={c.accessory === 'LightningHeadphones' ? '#FBBF24' : '#56D9EE'} />
            <rect x="91" y="50" width="7" height="15" rx="3" fill={c.accessory === 'LightningHeadphones' ? '#FBBF24' : '#56D9EE'} />
          </g>
        )}
        {c.accessory === 'Cap' && (
          <g>
            <path d="M47 42 Q70 24 93 42 Z" fill="#56D9EE" />
            <rect x="45" y="40" width="54" height="5" rx="2.5" fill="#9B7BFF" />
          </g>
        )}

        {/* Achievement Medal on Chest */}
        {c.special === 'AchievementMedal' && (
          <g>
            <line x1="66" y1="90" x2="70" y2="105" stroke="#FBBF24" strokeWidth="2" />
            <line x1="74" y1="90" x2="70" y2="105" stroke="#FBBF24" strokeWidth="2" />
            <circle cx="70" cy="108" r="6" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="1.2" />
          </g>
        )}

        {/* Crowns */}
        {(c.special === 'SilverCrown' || c.special === 'GoldenCrown' || c.special === 'PlatinumCrown') && (
          <path
            d="M54 32 L57 18 L65 25 L70 14 L75 25 L83 18 L86 32 Z"
            fill={
              c.special === 'PlatinumCrown'
                ? '#E0F2FE'
                : c.special === 'GoldenCrown'
                ? '#FBBF24'
                : '#CBD5E1'
            }
            stroke={c.special === 'PlatinumCrown' ? '#56D9EE' : '#FFFFFF'}
            strokeWidth="1.2"
          />
        )}
      </g>

      {/* Magical Sparkles Overlay */}
      {c.special === 'MagicalSparkles' && (
        <g fill="#56D9EE" fontSize="12">
          <text x="18" y="34">✦</text>
          <text x="112" y="42" fill="#F17BC4">✧</text>
          <text x="22" y="106" fill="#9B7BFF">✦</text>
        </g>
      )}
    </svg>
  );
};
