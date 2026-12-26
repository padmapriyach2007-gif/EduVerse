import React from 'react';
import {
  BookOpen,
  GraduationCap,
  Code2,
  Lightbulb,
  Atom,
  Compass,
  PenTool,
  BrainCircuit,
  Sparkles,
  Laptop,
} from 'lucide-react';

const FLOATING_ITEMS = [
  { Icon: BookOpen, top: '8%', left: '6%', size: 36, color: 'text-[#56D9EE]/20', anim: 'edu-drift-1', duration: '18s', delay: '0s' },
  { Icon: GraduationCap, top: '14%', left: '82%', size: 42, color: 'text-[#9B7BFF]/22', anim: 'edu-drift-2', duration: '22s', delay: '-4s' },
  { Icon: Code2, top: '28%', left: '16%', size: 32, color: 'text-[#F17BC4]/18', anim: 'edu-drift-3', duration: '20s', delay: '-7s' },
  { Icon: Atom, top: '24%', left: '72%', size: 38, color: 'text-[#56D9EE]/18', anim: 'edu-drift-4', duration: '25s', delay: '-2s' },
  { Icon: Lightbulb, top: '48%', left: '8%', size: 34, color: 'text-[#9B7BFF]/20', anim: 'edu-drift-2', duration: '19s', delay: '-9s' },
  { Icon: BrainCircuit, top: '52%', left: '88%', size: 40, color: 'text-[#56D9EE]/20', anim: 'edu-drift-1', duration: '24s', delay: '-5s' },
  { Icon: Compass, top: '70%', left: '22%', size: 36, color: 'text-[#9B7BFF]/20', anim: 'edu-drift-4', duration: '21s', delay: '-11s' },
  { Icon: PenTool, top: '76%', left: '76%', size: 32, color: 'text-[#F17BC4]/20', anim: 'edu-drift-3', duration: '23s', delay: '-3s' },
  { Icon: Laptop, top: '86%', left: '10%', size: 38, color: 'text-[#56D9EE]/18', anim: 'edu-drift-2', duration: '26s', delay: '-8s' },
  { Icon: Sparkles, top: '84%', left: '54%', size: 30, color: 'text-[#9B7BFF]/22', anim: 'edu-drift-1', duration: '17s', delay: '-6s' },
  { Icon: BookOpen, top: '40%', left: '48%', size: 34, color: 'text-[#56D9EE]/14', anim: 'edu-drift-3', duration: '27s', delay: '-13s' },
  { Icon: GraduationCap, top: '64%', left: '60%', size: 36, color: 'text-[#F17BC4]/16', anim: 'edu-drift-4', duration: '20s', delay: '-10s' },
];

export const StudyBackground: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {FLOATING_ITEMS.map(({ Icon, top, left, size, color, anim, duration, delay }, idx) => (
        <div
          key={idx}
          className={`absolute ${color}`}
          style={{
            top,
            left,
            animation: `${anim} ${duration} ease-in-out infinite`,
            animationDelay: delay,
          }}
        >
          <Icon style={{ width: size, height: size }} strokeWidth={1.5} />
        </div>
      ))}
    </div>
  );
};
