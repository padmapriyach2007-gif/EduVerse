import React from 'react';
import { Sparkles } from 'lucide-react';

interface EduverseLogoProps {
  compact?: boolean;
}

export const EduverseLogo: React.FC<EduverseLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#9B7BFF] via-[#56D9EE] to-[#F17BC4] p-[1.5px] shadow-[0_0_20px_rgba(155,123,255,0.45)]">
        <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#080B16]">
          <Sparkles className="h-5 w-5 text-[#56D9EE]" />
        </div>
      </div>
      {!compact && (
        <div>
          <span className="font-display text-xl font-bold tracking-tight neon-gradient-text">
            Eduverse
          </span>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#56D9EE]/80 font-medium">
            Learn · Play · Evolve
          </p>
        </div>
      )}
    </div>
  );
};
