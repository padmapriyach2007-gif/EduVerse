import React from 'react';
import {
  LayoutDashboard,
  PlayCircle,
  BookOpen,
  Code2,
  BrainCircuit,
  Gamepad2,
  Handshake,
  Bot,
  Users,
  Trophy,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { NavSection } from '../types';
import { EduverseLogo } from './EduverseLogo';

interface SidebarProps {
  active: NavSection;
  onSelect: (section: NavSection) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: React.ElementType; accent?: string }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'video', label: 'Video Learning', icon: PlayCircle },
  { id: 'notes', label: 'Study Notes', icon: BookOpen },
  { id: 'practice', label: 'Practice Arena', icon: Code2 },
  { id: 'quizverse', label: 'QuizVerse', icon: BrainCircuit },
  { id: 'games', label: 'Game Arena', icon: Gamepad2 },
  { id: 'skill-exchange', label: 'Skill Exchange', icon: Handshake },
  { id: 'ai-tutor', label: 'AI Tutor', icon: Bot, accent: 'text-[#56D9EE]' },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  active,
  onSelect,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleNav = (id: NavSection) => {
    onSelect(id);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col justify-between bg-[#0B0F1F]/95 border-r border-white/10 px-4 py-5 backdrop-blur-xl">
      <div>
        <div className="flex items-center justify-between px-2 mb-6">
          <EduverseLogo />
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1.5 text-[#F4F6FF]/60 hover:bg-white/5 hover:text-[#F4F6FF]"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#9B7BFF]/25 via-[#56D9EE]/15 to-transparent text-[#F4F6FF] border border-[#9B7BFF]/40 shadow-[0_0_18px_rgba(155,123,255,0.2)]'
                    : 'text-[#F4F6FF]/65 hover:bg-white/[0.04] hover:text-[#F4F6FF] border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    isActive
                      ? 'text-[#56D9EE]'
                      : item.accent || 'text-[#F4F6FF]/50 group-hover:text-[#9B7BFF]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
                {item.id === 'ai-tutor' && (
                  <span className="ml-auto rounded-full bg-[#56D9EE]/15 px-2 py-0.5 text-[10px] font-semibold text-[#56D9EE]">
                    AI
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-white/10">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#F17BC4] hover:bg-[#F17BC4]/10 transition"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">{content}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full">{content}</div>
          <div className="flex-1 bg-black/65 backdrop-blur-xs" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
};
