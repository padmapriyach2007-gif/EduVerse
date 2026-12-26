import React from 'react';
import {
  BookOpen,
  GraduationCap,
  Code2,
  Lightbulb,
  Atom,
  Compass,
  Trophy,
  BrainCircuit,
  Sparkles,
  Terminal,
} from 'lucide-react';

const FLOATING_ITEMS = [
  { Icon: BookOpen, top: '10%', left: '7%', box: 54, iconSize: 24, theme: 'border-[#56D9EE]/35 text-[#56D9EE] shadow-[0_0_24px_rgba(86,217,238,0.2)]', anim: 'edu-drift-1', duration: '18s', delay: '0s' },
  { Icon: GraduationCap, top: '12%', left: '84%', box: 58, iconSize: 26, theme: 'border-[#9B7BFF]/38 text-[#9B7BFF] shadow-[0_0_24px_rgba(155,123,255,0.22)]', anim: 'edu-drift-2', duration: '22s', delay: '-4s' },
  { Icon: Code2, top: '32%', left: '14%', box: 48, iconSize: 22, theme: 'border-[#F17BC4]/35 text-[#F17BC4] shadow-[0_0_24px_rgba(241,123,196,0.2)]', anim: 'edu-drift-3', duration: '20s', delay: '-7s' },
  { Icon: Atom, top: '28%', left: '78%', box: 52, iconSize: 24, theme: 'border-[#56D9EE]/35 text-[#56D9EE] shadow-[0_0_24px_rgba(86,217,238,0.2)]', anim: 'edu-drift-4', duration: '25s', delay: '-2s' },
  { Icon: Lightbulb, top: '54%', left: '8%', box: 50, iconSize: 22, theme: 'border-[#9B7BFF]/38 text-[#9B7BFF] shadow-[0_0_24px_rgba(155,123,255,0.22)]', anim: 'edu-drift-2', duration: '19s', delay: '-9s' },
  { Icon: Trophy, top: '56%', left: '86%', box: 54, iconSize: 24, theme: 'border-[#F17BC4]/35 text-[#F17BC4] shadow-[0_0_24px_rgba(241,123,196,0.2)]', anim: 'edu-drift-1', duration: '24s', delay: '-5s' },
  { Icon: Terminal, top: '76%', left: '18%', box: 48, iconSize: 22, theme: 'border-[#56D9EE]/35 text-[#56D9EE] shadow-[0_0_24px_rgba(86,217,238,0.2)]', anim: 'edu-drift-4', duration: '21s', delay: '-11s' },
  { Icon: Sparkles, top: '78%', left: '76%', box: 50, iconSize: 22, theme: 'border-[#9B7BFF]/38 text-[#9B7BFF] shadow-[0_0_24px_rgba(155,123,255,0.22)]', anim: 'edu-drift-3', duration: '23s', delay: '-3s' },
  { Icon: Compass, top: '84%', left: '46%', box: 46, iconSize: 20, theme: 'border-[#56D9EE]/30 text-[#56D9EE] shadow-[0_0_20px_rgba(86,217,238,0.18)]', anim: 'edu-drift-2', duration: '26s', delay: '-8s' },
  { Icon: BrainCircuit, top: '18%', left: '48%', box: 46, iconSize: 20, theme: 'border-[#9B7BFF]/30 text-[#9B7BFF] shadow-[0_0_20px_rgba(155,123,255,0.18)]', anim: 'edu-drift-1', duration: '22s', delay: '-6s' },
];

interface StudyBackgroundProps {
  subtle?: boolean;
}

export const StudyBackground: React.FC<StudyBackgroundProps> = ({ subtle = false }) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {FLOATING_ITEMS.map(({ Icon, top, left, box, iconSize, theme, anim, duration, delay }, idx) => (
        <div
          key={idx}
          className={`absolute flex items-center justify-center rounded-2xl ${
            subtle
              ? `bg-transparent border-transparent shadow-none opacity-20 ${theme.split(' ').find((c) => c.startsWith('text-')) || 'text-[#56D9EE]'}`
              : `border bg-gradient-to-br from-[#101629]/75 to-[#0B0F1D]/55 backdrop-blur-md opacity-55 ${theme}`
          }`}
          style={{
            top,
            left,
            width: box,
            height: box,
            animation: `${anim} ${duration} ease-in-out infinite`,
            animationDelay: delay,
          }}
        >
          <Icon style={{ width: iconSize, height: iconSize }} strokeWidth={1.75} />
        </div>
      ))}
    </div>
  );
};
