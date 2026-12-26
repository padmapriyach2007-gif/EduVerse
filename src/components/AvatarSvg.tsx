import React from 'react';
import { AvatarConfig, DEFAULT_AVATAR_CONFIG } from '../types';

interface AvatarSvgProps {
  config?: Partial<AvatarConfig>;
  size?: number;
  className?: string;
}

const SUIT_PALETTES: Record<string, [string, string]> = {
  '#7C3AED': ['#9B7BFF', '#5B21B6'],
  '#2563EB': ['#3B82F6', '#1E40AF'],
  '#0EA5E9': ['#38BDF8', '#0369A1'],
  '#EC4899': ['#F472B6', '#9D174D'],
  '#10B981': ['#34D399', '#065F46'],
  '#1E293B': ['#E2E8F0', '#64748B'],
  '#EF4444': ['#EF4444', '#991B1B'],
  '#F97316': ['#FB923C', '#C2410C'],
  '#22C55E': ['#4ADE80', '#15803D'],
};

export const AvatarSvg: React.FC<AvatarSvgProps> = ({ config, size = 120, className = '' }) => {
  const c: AvatarConfig = { ...DEFAULT_AVATAR_CONFIG, ...config };
  const bodyScale = c.bodyStyle === 'Athletic' ? 1.06 : c.bodyStyle === 'Chibi' ? 0.92 : 1;

  let [mainCol, darkCol] = SUIT_PALETTES[c.clothingColor] || [c.clothingColor, '#1E1B4B'];
  if (c.clothing === 'CodeNinjaHoodie') {
    [mainCol, darkCol] = ['#1E293B', '#090D16'];
  } else if (c.clothing === 'StudentUniform') {
    [mainCol, darkCol] = ['#3B82F6', '#1E3A8A'];
  }

  return (
    <svg width={size} height={size} viewBox="0 0 140 140" className={className} xmlns="http://www.w3.org/2000/svg">
      {(c.special === 'FireAura' || c.special === 'PlatinumFireAura') && (
        <path
          d="M24 118 Q14 78 40 48 Q36 26 60 18 Q72 4 84 18 Q108 26 102 48 Q126 78 114 118 Z"
          fill={c.special === 'PlatinumFireAura' ? 'rgba(103,232,249,0.22)' : 'rgba(251,146,60,0.26)'}
          stroke={c.special === 'PlatinumFireAura' ? '#67E8F9' : '#FB923C'}
          strokeWidth="2"
        />
      )}
      {c.special === 'GamingWings' && (
        <g fill="rgba(167,139,250,0.35)" stroke="#67E8F9" strokeWidth="2">
          <path d="M40 82 L10 56 L18 88 L36 96 Z" />
          <path d="M98 82 L128 56 L120 88 L102 96 Z" />
        </g>
      )}

      <g transform={`translate(70, 76) scale(${bodyScale}) translate(-70, -76)`}>
        {/* Ground shadow */}
        <ellipse cx="68" cy="124" rx="34" ry="8" fill="rgba(0,0,0,0.48)" />

        {/* Backpack */}
        <rect x="86" y="54" width="22" height="44" rx="9" fill={darkCol} stroke="#080B16" strokeWidth="5" />
        <path d="M90 58 H102 V72 H90 Z" fill={mainCol} opacity="0.55" />

        {/* Space-Bean Body */}
        <path
          d="M40 58 C40 34, 52 26, 68 26 C84 26, 94 34, 94 58 L94 110 C94 117, 89 121, 82 121 C76 121, 73 117, 73 111 L73 103 L61 103 L61 111 C61 117, 57 121, 50 121 C44 121, 40 117, 40 110 Z"
          fill={mainCol}
          stroke="#080B16"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        <path
          d="M43 84 Q68 92 91 80 L91 110 C91 115, 87 118, 82 118 C77 118, 76 115, 76 110 L76 100 L58 100 L58 110 C58 115, 55 118, 50 118 C46 118, 43 115, 43 110 Z"
          fill={darkCol}
          opacity="0.65"
        />

        {c.clothing === 'StudentUniform' && (
          <g>
            <path d="M58 84 L66 104 L74 84 Z" fill="#F8FAFC" opacity="0.9" />
            <path d="M64 88 L68 88 L67 104 L65 104 Z" fill="#A78BFA" />
          </g>
        )}
        {c.clothing === 'GamingJersey' && (
          <path d="M45 92 H89" stroke="#67E8F9" strokeWidth="3" opacity="0.85" />
        )}
        {c.clothing === 'Jacket' && (
          <line x1="67" y1="78" x2="67" y2="100" stroke="#080B16" strokeWidth="3" />
        )}

        {/* Glossy Visor */}
        <rect
          x="31"
          y="45"
          width="44"
          height="26"
          rx="13"
          fill={c.accessory === 'Sunglasses' ? '#1E293B' : c.eyeColor || '#93C5FD'}
          stroke="#080B16"
          strokeWidth="5"
        />
        <path d="M35 61 Q53 68 71 60" stroke="#475569" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.55" />
        <ellipse cx="48" cy="52" rx="12" ry="4.5" fill="#FFFFFF" opacity="0.85" />

        {/* Accessories */}
        {(c.accessory === 'Glasses' || c.accessory === 'ScholarGlasses') && (
          <rect
            x="31"
            y="45"
            width="44"
            height="26"
            rx="13"
            fill="none"
            stroke={c.accessory === 'ScholarGlasses' ? '#FBBF24' : '#67E8F9'}
            strokeWidth="2.5"
          />
        )}
        {(c.accessory === 'Headphones' || c.accessory === 'LightningHeadphones') && (
          <g>
            <path
              d="M38 44 A30 26 0 0 1 96 48"
              fill="none"
              stroke={c.accessory === 'LightningHeadphones' ? '#FBBF24' : '#A78BFA'}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <rect
              x="88"
              y="44"
              width="9"
              height="16"
              rx="4"
              fill={c.accessory === 'LightningHeadphones' ? '#FBBF24' : '#A78BFA'}
              stroke="#080B16"
              strokeWidth="2"
            />
          </g>
        )}
        {c.accessory === 'Cap' && (
          <g>
            <path d="M38 34 Q67 16 94 34 Z" fill="#67E8F9" stroke="#080B16" strokeWidth="3.5" />
            <path d="M26 34 H84" stroke="#080B16" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {c.special === 'AchievementMedal' && (
          <circle cx="67" cy="92" r="7" fill="#FBBF24" stroke="#080B16" strokeWidth="2.5" />
        )}
        {(c.special === 'SilverCrown' || c.special === 'GoldenCrown' || c.special === 'PlatinumCrown') && (
          <path
            d="M48 29 L52 14 L61 22 L68 10 L75 22 L84 14 L88 29 Z"
            fill={c.special === 'PlatinumCrown' ? '#E0F2FE' : c.special === 'GoldenCrown' ? '#FBBF24' : '#CBD5E1'}
            stroke="#080B16"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}
      </g>

      {c.special === 'MagicalSparkles' && (
        <g fill="#67E8F9" fontSize="13">
          <text x="16" y="34">✦</text>
          <text x="114" y="42" fill="#F17BC4">✧</text>
          <text x="20" y="108" fill="#A78BFA">✦</text>
        </g>
      )}
    </svg>
  );
};
