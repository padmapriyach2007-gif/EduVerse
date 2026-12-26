import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';

const DATA_DIR = path.join(process.cwd(), 'server', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatarColor: string;
  role: string;
  xp: number;
  streak: number;
  dailyGoalMinutes: number;
  dailyProgressMinutes: number;
  skillCoins: number;
  completedLessons: string[];
  bookmarkedNotes: string[];
  unlockedBadges: string[];
  teachSkills: string[];
  learnSkills: string[];
  blockedUsers: string[];
  quizHistory: Array<{
    id: string;
    quizTitle: string;
    topic: string;
    score: number;
    total: number;
    xpEarned: number;
    difficulty: string;
    date: string;
  }>;
  settings: {
    soundEffects: boolean;
    dailyReminders: boolean;
    publicProfile: boolean;
    reducedMotion: boolean;
    preferredDifficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  };
  createdAt: string;
}

export interface SkillRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toPeerId: string;
  toPeerName: string;
  teachSkill: string;
  learnSkill: string;
  message: string;
  status: 'pending' | 'accepted' | 'completed';
  rating?: number;
  review?: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorBadge: string;
  title: string;
  content: string;
  tag: string;
  likes: number;
  replies: Array<{ id: string; author: string; text: string; time: string }>;
  createdAt: string;
}

export interface ReportRecord {
  id: string;
  reporterId: string;
  targetId: string;
  targetName: string;
  reason: string;
  createdAt: string;
}

export interface DatabaseSchema {
  users: UserRecord[];
  skillRequests: SkillRequest[];
  communityPosts: CommunityPost[];
  reports: ReportRecord[];
}

function createSeedData(): DatabaseSchema {
  const demoHash = bcrypt.hashSync('Password123!', 10);
  return {
    users: [
      {
        id: 'user-demo-1',
        name: 'Alex Mercer',
        email: 'alex@eduverse.io',
        passwordHash: demoHash,
        avatarColor: 'from-[#9B7BFF] to-[#56D9EE]',
        role: 'Full-Stack Explorer',
        xp: 4850,
        streak: 14,
        dailyGoalMinutes: 45,
        dailyProgressMinutes: 32,
        skillCoins: 240,
        completedLessons: ['vid-1-1', 'vid-1-2', 'vid-2-1', 'vid-3-1'],
        bookmarkedNotes: ['note-dsa-1', 'note-react-1'],
        unlockedBadges: ['first-spark', 'streak-7', 'quiz-master', 'code-ninja'],
        teachSkills: ['Python', 'TypeScript', 'Data Structures'],
        learnSkills: ['UI/UX Design', 'System Design', 'WebGL'],
        blockedUsers: [],
        quizHistory: [
          {
            id: 'qh-1',
            quizTitle: 'Async JavaScript & Event Loop',
            topic: 'JavaScript',
            score: 5,
            total: 5,
            xpEarned: 150,
            difficulty: 'Intermediate',
            date: '2026-12-24',
          },
          {
            id: 'qh-2',
            quizTitle: 'Graph Algorithms & BFS/DFS',
            topic: 'DSA',
            score: 4,
            total: 5,
            xpEarned: 120,
            difficulty: 'Advanced',
            date: '2026-12-25',
          },
        ],
        settings: {
          soundEffects: true,
          dailyReminders: true,
          publicProfile: true,
          reducedMotion: false,
          preferredDifficulty: 'Intermediate',
        },
        createdAt: '2026-12-01T10:00:00.000Z',
      },
    ],
    skillRequests: [
      {
        id: 'sr-1',
        fromUserId: 'peer-maya',
        fromUserName: 'Maya Lin',
        toPeerId: 'user-demo-1',
        toPeerName: 'Alex Mercer',
        teachSkill: 'UI/UX Design',
        learnSkill: 'Python',
        message: 'Hey Alex! I can walk you through Figma auto-layout & design systems in exchange for Python async patterns.',
        status: 'pending',
        createdAt: '2026-12-25T14:30:00.000Z',
      },
    ],
    communityPosts: [
      {
        id: 'post-1',
        authorId: 'peer-maya',
        authorName: 'Maya Lin',
        authorBadge: 'Design Mentor',
        title: 'How I mastered CSS Grid + Glassmorphism in 7 days',
        content: 'Breaking down complex dashboards into reusable 8px spacing tokens and subtle 1px translucent borders completely leveled up my UI work.',
        tag: 'UI/UX',
        likes: 42,
        replies: [
          { id: 'rep-1', author: 'Devon K.', text: 'The 1px rgba border trick is undefeated!', time: '2h ago' },
        ],
        createdAt: '2026-12-26T09:00:00.000Z',
      },
      {
        id: 'post-2',
        authorId: 'peer-arjun',
        authorName: 'Arjun Patel',
        authorBadge: 'Algo Grandmaster',
        title: 'Dynamic Programming pattern cheat-sheet',
        content: 'Always identify: 1) State variables, 2) Recurrence transition, 3) Base cases, 4) Memoization vs Tabulation.',
        tag: 'DSA',
        likes: 67,
        replies: [],
        createdAt: '2026-12-26T06:15:00.000Z',
      },
    ],
    reports: [],
  };
}

export function readDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw) as DatabaseSchema;
}

export function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
