import React, { useEffect, useState } from 'react';
import { Menu, Flame, Zap, Coins, Sparkles } from 'lucide-react';
import { CommunityPost, NavSection, SkillRequest, UserProfile } from './types';
import { api, getStoredToken, setStoredToken } from './lib/api';
import { AuthPages } from './components/AuthPages';
import { Sidebar } from './components/Sidebar';
import { StudyBackground } from './components/StudyBackground';
import { OverviewView } from './components/OverviewView';
import { VideoLearningView } from './components/VideoLearningView';
import { StudyNotesView } from './components/StudyNotesView';
import { PracticeArenaView } from './components/PracticeArenaView';
import { QuizVerseView } from './components/QuizVerseView';
import { GameArenaView } from './components/GameArenaView';
import { SkillExchangeView } from './components/SkillExchangeView';
import { AiTutorView } from './components/AiTutorView';
import { CommunityView } from './components/CommunityView';
import { AchievementsView } from './components/AchievementsView';
import { SettingsView } from './components/SettingsView';

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Dashboard Overview',
  video: 'Video Learning Hub',
  notes: 'Study Notes & Code Guides',
  practice: 'Practice Arena',
  quizverse: 'QuizVerse',
  games: 'Game Arena',
  'skill-exchange': 'Peer Skill Exchange',
  'ai-tutor': 'AI Tutor — Nova',
  community: 'Community & Collaboration',
  achievements: 'Progress & Achievements',
  settings: 'Settings',
};

export function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [skillRequests, setSkillRequests] = useState<SkillRequest[]>([]);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);
  const [booting, setBooting] = useState(true);
  const [active, setActive] = useState<NavSection>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  const loadSession = async () => {
    try {
      const data = await api.me();
      setUser(data.user);
      setSkillRequests(data.skillRequests);
      setCommunityPosts(data.communityPosts);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setBooting(false);
    }
  };

  useEffect(() => {
    if (getStoredToken()) {
      loadSession();
    } else {
      setBooting(false);
    }
  }, []);

  const handleAuthSuccess = async (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    await loadSession();
  };

  const handleLogout = () => {
    setStoredToken(null);
    setUser(null);
    setActive('overview');
  };

  if (booting) {
    return (
      <div className="min-h-screen bg-[#080B16] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Sparkles className="h-8 w-8 text-[#56D9EE] animate-pulse" />
          <p className="text-sm font-display text-[#F4F6FF]/75">Loading Eduverse...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPages onSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="relative min-h-screen bg-transparent text-[#F4F6FF] flex">
      <StudyBackground subtle />
      <Sidebar
        active={active}
        onSelect={setActive}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top HUD Bar */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080B16]/85 backdrop-blur-xl px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-white/10 p-2 text-[#F4F6FF]/80 hover:text-[#56D9EE]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg sm:text-xl font-bold text-[#F4F6FF]">
                {SECTION_TITLES[active]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[#F17BC4]/30 bg-[#F17BC4]/10 px-3 py-1.5 text-xs font-semibold text-[#F17BC4]">
              <Flame className="h-3.5 w-3.5" />
              {user.streak}d
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-[#9B7BFF]/35 bg-[#9B7BFF]/15 px-3 py-1.5 text-xs font-mono font-semibold text-[#F4F6FF]">
              <Zap className="h-3.5 w-3.5 text-[#56D9EE]" />
              {user.xp.toLocaleString()} XP
            </div>
            <div className="hidden md:flex items-center gap-1.5 rounded-xl border border-[#56D9EE]/30 bg-[#56D9EE]/10 px-3 py-1.5 text-xs font-semibold text-[#56D9EE]">
              <Coins className="h-3.5 w-3.5" />
              {user.skillCoins}
            </div>
            <div
              className={`h-9 w-9 rounded-xl bg-gradient-to-br ${user.avatarColor} flex items-center justify-center font-display text-xs font-bold text-[#080B16]`}
              title={user.name}
            >
              {user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {active === 'overview' && <OverviewView user={user} onNavigate={setActive} />}
          {active === 'video' && (
            <VideoLearningView
              user={user}
              onCompleteLesson={async (lessonId, xp) => {
                const res = await api.completeLesson(lessonId, xp);
                setUser(res.user);
              }}
            />
          )}
          {active === 'notes' && (
            <StudyNotesView
              user={user}
              onToggleBookmark={async (noteId) => {
                const res = await api.toggleBookmark(noteId);
                setUser(res.user);
              }}
            />
          )}
          {active === 'practice' && (
            <PracticeArenaView
              onReward={async (xp, coins) => {
                const res = await api.rewardGame({ xp, coins });
                setUser(res.user);
              }}
            />
          )}
          {active === 'quizverse' && (
            <QuizVerseView
              user={user}
              onSubmitQuiz={async (payload) => {
                const res = await api.submitQuiz(payload);
                setUser(res.user);
                return res.xpEarned;
              }}
            />
          )}
          {active === 'games' && (
            <GameArenaView
              onReward={async (xp, coins, badgeId) => {
                const res = await api.rewardGame({ xp, coins, badgeId });
                setUser(res.user);
              }}
            />
          )}
          {active === 'skill-exchange' && (
            <SkillExchangeView
              user={user}
              skillRequests={skillRequests}
              onUpdateSkills={async (teach, learn) => {
                const res = await api.updateSkillProfile(teach, learn);
                setUser(res.user);
              }}
              onSendRequest={async (payload) => {
                const res = await api.sendSkillRequest(payload);
                setSkillRequests(res.skillRequests);
              }}
              onUpdateRequest={async (id, payload) => {
                const res = await api.updateSkillRequest(id, payload);
                setSkillRequests(res.skillRequests);
                setUser(res.user);
              }}
              onBlockPeer={async (targetId, targetName, reason) => {
                const res = await api.blockPeer(targetId, targetName, reason);
                setUser(res.user);
              }}
            />
          )}
          {active === 'ai-tutor' && <AiTutorView user={user} />}
          {active === 'community' && (
            <CommunityView
              posts={communityPosts}
              onCreatePost={async (title, content, tag) => {
                const res = await api.createPost(title, content, tag);
                setCommunityPosts(res.communityPosts);
                setUser(res.user);
              }}
              onLikePost={async (id) => {
                const res = await api.likePost(id);
                setCommunityPosts(res.communityPosts);
              }}
            />
          )}
          {active === 'achievements' && <AchievementsView user={user} />}
          {active === 'settings' && (
            <SettingsView
              user={user}
              onSave={async (payload) => {
                const res = await api.updateSettings(payload);
                setUser(res.user);
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
