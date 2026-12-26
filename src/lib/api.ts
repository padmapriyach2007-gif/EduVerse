import { UserProfile, SkillRequest, CommunityPost } from '../types';

const TOKEN_KEY = 'eduverse_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  signup: (name: string, email: string, password: string) =>
    request<{ token: string; user: UserProfile }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
  oauth: (provider: 'google' | 'github') =>
    request<{ token: string; user: UserProfile }>('/api/auth/oauth', {
      method: 'POST',
      body: JSON.stringify({ provider }),
    }),
  me: () =>
    request<{ user: UserProfile; skillRequests: SkillRequest[]; communityPosts: CommunityPost[] }>('/api/me'),
  getAchievements: () =>
    request<{
      levelInfo: {
        level: number;
        title: string;
        totalXp: number;
        nextLevelXp: number;
        xpToNextLevel: number;
        progressPct: number;
      };
      achievements: Array<{
        id: string;
        name: string;
        description: string;
        category: string;
        rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
        xp_reward: number;
        metric_key: string;
        target_value: number;
        current: number;
        status: 'unlocked' | 'in_progress' | 'locked';
        unlockedAt: string | null;
        icon: string;
      }>;
      transactions: Array<{
        id: number;
        source: string;
        reason: string;
        xp_amount: number;
        created_at: string;
      }>;
      missions: Array<{
        id: string;
        scope: string;
        title: string;
        desc: string;
        target: number;
        current: number;
        xp: number;
        completed: boolean;
        claimed: boolean;
      }>;
    }>('/api/achievements'),
  claimMission: (missionId: string) =>
    request<{ user: UserProfile; xpGained: number }>('/api/missions/claim', {
      method: 'POST',
      body: JSON.stringify({ missionId }),
    }),
  completeLesson: (lessonId: string, xp: number, minutes = 10) =>
    request<{ user: UserProfile }>('/api/progress/lesson', {
      method: 'POST',
      body: JSON.stringify({ lessonId, xp, minutes }),
    }),
  toggleBookmark: (noteId: string) =>
    request<{ user: UserProfile }>('/api/notes/bookmark', {
      method: 'POST',
      body: JSON.stringify({ noteId }),
    }),
  submitQuiz: (payload: {
    quizTitle: string;
    topic: string;
    score: number;
    total: number;
    difficulty: string;
  }) =>
    request<{ user: UserProfile; xpEarned: number }>('/api/quizzes/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  rewardGame: (payload: { xp: number; coins: number; badgeId?: string }) =>
    request<{ user: UserProfile }>('/api/games/reward', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateSkillProfile: (teachSkills: string[], learnSkills: string[]) =>
    request<{ user: UserProfile }>('/api/skills/profile', {
      method: 'PUT',
      body: JSON.stringify({ teachSkills, learnSkills }),
    }),
  sendSkillRequest: (payload: {
    toPeerId: string;
    toPeerName: string;
    teachSkill: string;
    learnSkill: string;
    message: string;
  }) =>
    request<{ request: SkillRequest; skillRequests: SkillRequest[] }>('/api/skills/request', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateSkillRequest: (id: string, payload: { status?: 'accepted' | 'completed'; rating?: number; review?: string }) =>
    request<{ skillRequests: SkillRequest[]; user: UserProfile }>(`/api/skills/request/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  blockPeer: (targetId: string, targetName: string, reason?: string) =>
    request<{ user: UserProfile }>('/api/moderation/block', {
      method: 'POST',
      body: JSON.stringify({ targetId, targetName, reason }),
    }),
  createPost: (title: string, content: string, tag: string) =>
    request<{ communityPosts: CommunityPost[]; user: UserProfile }>('/api/community/posts', {
      method: 'POST',
      body: JSON.stringify({ title, content, tag }),
    }),
  likePost: (id: string) =>
    request<{ communityPosts: CommunityPost[] }>(`/api/community/posts/${id}/like`, {
      method: 'POST',
    }),
  updateSettings: (payload: Partial<UserProfile>) =>
    request<{ user: UserProfile }>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
