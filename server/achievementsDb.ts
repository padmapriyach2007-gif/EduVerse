import path from 'node:path';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.join(process.cwd(), 'server', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const SQLITE_PATH = path.join(DATA_DIR, 'achievements.db');
const db = new DatabaseSync(SQLITE_PATH);

export type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  category: string;
  rarity: Rarity;
  xp_reward: number;
  metric_key: string;
  target_value: number;
  icon: string;
}

export const LEVELS = [
  { level: 1, title: 'Beginner', minXp: 0 },
  { level: 2, title: 'Curious Learner', minXp: 500 },
  { level: 3, title: 'Knowledge Seeker', minXp: 1200 },
  { level: 4, title: 'Skill Builder', minXp: 2200 },
  { level: 5, title: 'Code Explorer', minXp: 3500 },
  { level: 6, title: 'Quiz Challenger', minXp: 5000 },
  { level: 7, title: 'Tech Innovator', minXp: 7000 },
  { level: 8, title: 'Peer Mentor', minXp: 9500 },
  { level: 9, title: 'Grand Scholar', minXp: 12500 },
  { level: 10, title: 'Eduverse Legend', minXp: 16000 },
];

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  // Common (50-100 XP) - 8 achievements
  { id: 'first-spark', name: 'First Spark', description: 'Joined Eduverse and started your learning journey.', category: 'Academic Excellence', rarity: 'Common', xp_reward: 50, metric_key: 'joined', target_value: 1, icon: 'Sparkles' },
  { id: 'streak-3', name: '3-Day Igniter', description: 'Maintained a 3-day learning streak.', category: 'Streaks', rarity: 'Common', xp_reward: 75, metric_key: 'streak', target_value: 3, icon: 'Flame' },
  { id: 'lesson-1', name: 'First Lesson', description: 'Completed your first video lesson.', category: 'Courses', rarity: 'Common', xp_reward: 60, metric_key: 'lessons_completed', target_value: 1, icon: 'PlayCircle' },
  { id: 'quiz-first', name: 'Quiz Rookie', description: 'Completed your first QuizVerse assessment.', category: 'Quizzes', rarity: 'Common', xp_reward: 70, metric_key: 'quizzes_completed', target_value: 1, icon: 'BrainCircuit' },
  { id: 'code-first', name: 'Hello World', description: 'Solved your first coding or game challenge.', category: 'Coding', rarity: 'Common', xp_reward: 80, metric_key: 'challenges_solved', target_value: 1, icon: 'Terminal' },
  { id: 'notes-bookmark-1', name: 'Note Taker', description: 'Bookmarked your first Study Note.', category: 'Academic Excellence', rarity: 'Common', xp_reward: 50, metric_key: 'notes_bookmarked', target_value: 1, icon: 'Bookmark' },
  { id: 'community-first', name: 'Voice in the Verse', description: 'Published your first Community discussion.', category: 'Group Activities', rarity: 'Common', xp_reward: 90, metric_key: 'community_posts', target_value: 1, icon: 'MessageSquare' },
  { id: 'skill-profile', name: 'Skill Sharer', description: 'Listed at least 2 skills you can teach.', category: 'Peer Mentoring', rarity: 'Common', xp_reward: 100, metric_key: 'teach_skills', target_value: 2, icon: 'Handshake' },

  // Rare (150-300 XP) - 8 achievements
  { id: 'streak-7', name: '7-Day Velocity', description: 'Maintained a 7-day continuous learning streak.', category: 'Streaks', rarity: 'Rare', xp_reward: 150, metric_key: 'streak', target_value: 7, icon: 'Flame' },
  { id: 'lesson-sprinter', name: 'Lesson Sprinter', description: 'Completed 5 video lessons across courses.', category: 'Courses', rarity: 'Rare', xp_reward: 200, metric_key: 'lessons_completed', target_value: 5, icon: 'PlayCircle' },
  { id: 'quiz-5', name: 'Quiz Regular', description: 'Completed 5 quizzes in QuizVerse.', category: 'Quizzes', rarity: 'Rare', xp_reward: 220, metric_key: 'quizzes_completed', target_value: 5, icon: 'BrainCircuit' },
  { id: 'code-ninja', name: 'Code Ninja', description: 'Solved 3 coding or Game Arena challenges.', category: 'Coding', rarity: 'Rare', xp_reward: 180, metric_key: 'challenges_solved', target_value: 3, icon: 'Code2' },
  { id: 'notes-scholar', name: 'Archive Scholar', description: 'Bookmarked 3 Study Notes for revision.', category: 'Academic Excellence', rarity: 'Rare', xp_reward: 160, metric_key: 'notes_bookmarked', target_value: 3, icon: 'BookOpen' },
  { id: 'skill-swap-1', name: 'Peer Connector', description: 'Sent or accepted a 1-on-1 Skill Exchange request.', category: 'Peer Mentoring', rarity: 'Rare', xp_reward: 200, metric_key: 'skill_swaps_started', target_value: 1, icon: 'Users' },
  { id: 'community-3', name: 'Community Catalyst', description: 'Published 3 helpful Community discussions.', category: 'Group Activities', rarity: 'Rare', xp_reward: 240, metric_key: 'community_posts', target_value: 3, icon: 'Users' },
  { id: 'subject-web', name: 'Web Architect', description: 'Completed 3 lessons in Web Dev or UI/UX.', category: 'Subject Mastery', rarity: 'Rare', xp_reward: 280, metric_key: 'lessons_completed', target_value: 3, icon: 'Compass' },

  // Epic (350-600 XP) - 8 achievements
  { id: 'streak-14', name: 'Fortnight Focus', description: 'Maintained a 14-day learning streak.', category: 'Streaks', rarity: 'Epic', xp_reward: 400, metric_key: 'streak', target_value: 14, icon: 'Flame' },
  { id: 'quiz-master', name: 'QuizVerse Ace', description: 'Scored 100% on a timed QuizVerse challenge.', category: 'Quizzes', rarity: 'Epic', xp_reward: 350, metric_key: 'perfect_quizzes', target_value: 1, icon: 'Trophy' },
  { id: 'quiz-perfect-3', name: 'Precision Mind', description: 'Scored 100% on 3 different quizzes.', category: 'Quizzes', rarity: 'Epic', xp_reward: 500, metric_key: 'perfect_quizzes', target_value: 3, icon: 'Target' },
  { id: 'code-10', name: 'Algorithm Tactician', description: 'Solved 10 coding & debugging challenges.', category: 'Coding', rarity: 'Epic', xp_reward: 450, metric_key: 'challenges_solved', target_value: 10, icon: 'Terminal' },
  { id: 'lesson-10', name: 'Course Conqueror', description: 'Completed 10 video lessons.', category: 'Courses', rarity: 'Epic', xp_reward: 420, metric_key: 'lessons_completed', target_value: 10, icon: 'Award' },
  { id: 'xp-5000', name: 'Rising Titan', description: 'Accumulated 5,000 total XP.', category: 'Academic Excellence', rarity: 'Epic', xp_reward: 550, metric_key: 'total_xp', target_value: 5000, icon: 'Zap' },
  { id: 'skill-mentor', name: 'Peer Mentor', description: 'Completed a 1-on-1 Skill Exchange session.', category: 'Peer Mentoring', rarity: 'Epic', xp_reward: 480, metric_key: 'skill_swaps_completed', target_value: 1, icon: 'Handshake' },
  { id: 'creative-builder', name: 'Creative Builder', description: 'Earned 300+ Skill Coins from games & mentoring.', category: 'Creative Projects', rarity: 'Epic', xp_reward: 600, metric_key: 'skill_coins', target_value: 300, icon: 'Sparkles' },

  // Legendary (700-1500 XP) - 6 achievements
  { id: 'streak-30', name: 'Unstoppable Orbit', description: 'Maintained a 30-day continuous learning streak.', category: 'Streaks', rarity: 'Legendary', xp_reward: 900, metric_key: 'streak', target_value: 30, icon: 'Flame' },
  { id: 'code-25', name: 'Grandmaster Debugger', description: 'Solved 25 coding & Game Arena challenges.', category: 'Coding', rarity: 'Legendary', xp_reward: 1000, metric_key: 'challenges_solved', target_value: 25, icon: 'Code2' },
  { id: 'skill-mentor-5', name: 'Guiding Star', description: 'Completed 5 peer mentoring Skill Exchange sessions.', category: 'Peer Mentoring', rarity: 'Legendary', xp_reward: 1100, metric_key: 'skill_swaps_completed', target_value: 5, icon: 'Crown' },
  { id: 'subject-mastery', name: 'Polymath Scholar', description: 'Mastered 15 lessons across multiple tracks.', category: 'Subject Mastery', rarity: 'Legendary', xp_reward: 850, metric_key: 'lessons_completed', target_value: 15, icon: 'GraduationCap' },
  { id: 'xp-10000', name: 'Quantum Scholar', description: 'Reached 10,000 accumulated XP.', category: 'Academic Excellence', rarity: 'Legendary', xp_reward: 1200, metric_key: 'total_xp', target_value: 10000, icon: 'Zap' },
  { id: 'eduverse-legend', name: 'Eduverse Legend', description: 'Unlocked 20+ achievements and reached the pinnacle.', category: 'Subject Mastery', rarity: 'Legendary', xp_reward: 1500, metric_key: 'unlocked_count', target_value: 20, icon: 'Trophy' },
];

export function initAchievementsSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS achievement_definitions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      rarity TEXT NOT NULL,
      xp_reward INTEGER NOT NULL,
      metric_key TEXT NOT NULL,
      target_value INTEGER NOT NULL,
      icon TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS student_levels (
      level INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      min_xp INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS student_achievements (
      user_id TEXT NOT NULL,
      achievement_id TEXT NOT NULL,
      unlocked_at TEXT NOT NULL,
      PRIMARY KEY (user_id, achievement_id)
    );
    CREATE TABLE IF NOT EXISTS achievement_progress (
      user_id TEXT NOT NULL,
      metric_key TEXT NOT NULL,
      current_value INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, metric_key)
    );
    CREATE TABLE IF NOT EXISTS xp_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      source TEXT NOT NULL,
      reason TEXT NOT NULL,
      xp_amount INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS mission_claims (
      user_id TEXT NOT NULL,
      mission_id TEXT NOT NULL,
      period_key TEXT NOT NULL,
      xp_reward INTEGER NOT NULL,
      claimed_at TEXT NOT NULL,
      PRIMARY KEY (user_id, mission_id, period_key)
    );
  `);

  const upsertDef = db.prepare(`
    INSERT OR REPLACE INTO achievement_definitions
    (id, name, description, category, rarity, xp_reward, metric_key, target_value, icon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const a of ACHIEVEMENT_DEFS) {
    upsertDef.run(a.id, a.name, a.description, a.category, a.rarity, a.xp_reward, a.metric_key, a.target_value, a.icon);
  }

  const upsertLvl = db.prepare(`INSERT OR REPLACE INTO student_levels (level, title, min_xp) VALUES (?, ?, ?)`);
  for (const l of LEVELS) {
    upsertLvl.run(l.level, l.title, l.minXp);
  }
}

initAchievementsSchema();

export function calculateLevelInfo(totalXp: number) {
  let current = LEVELS[0];
  let next: (typeof LEVELS)[number] | null = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (totalXp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] ?? null;
    }
  }
  const xpIntoLevel = totalXp - current.minXp;
  const xpSpan = next ? next.minXp - current.minXp : 1;
  const progressPct = next ? Math.min(100, Math.round((xpIntoLevel / xpSpan) * 100)) : 100;
  return {
    level: current.level,
    title: current.title,
    totalXp,
    nextLevelXp: next ? next.minXp : current.minXp,
    xpToNextLevel: next ? Math.max(0, next.minXp - totalXp) : 0,
    progressPct,
  };
}

export function recordXpTransaction(userId: string, source: string, reason: string, xpAmount: number): void {
  if (xpAmount <= 0) return;
  db.prepare(`INSERT INTO xp_transactions (user_id, source, reason, xp_amount, created_at) VALUES (?, ?, ?, ?, ?)`)
    .run(userId, source, reason, xpAmount, new Date().toISOString());
}

export function syncMetricsAndUnlock(
  userId: string,
  metrics: Record<string, number>
): { newlyUnlocked: AchievementDef[]; bonusXp: number } {
  const now = new Date().toISOString();
  const upsertProg = db.prepare(`
    INSERT INTO achievement_progress (user_id, metric_key, current_value, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(user_id, metric_key) DO UPDATE SET
      current_value = MAX(achievement_progress.current_value, excluded.current_value),
      updated_at = excluded.updated_at
  `);

  for (const [key, val] of Object.entries(metrics)) {
    upsertProg.run(userId, key, val, now);
  }

  const unlockedRows = db.prepare(`SELECT achievement_id FROM student_achievements WHERE user_id = ?`).all(userId) as Array<{ achievement_id: string }>;
  const unlockedSet = new Set(unlockedRows.map((r) => r.achievement_id));

  const progRows = db.prepare(`SELECT metric_key, current_value FROM achievement_progress WHERE user_id = ?`).all(userId) as Array<{ metric_key: string; current_value: number }>;
  const progMap: Record<string, number> = {};
  for (const r of progRows) progMap[r.metric_key] = r.current_value;
  progMap.unlocked_count = unlockedSet.size;

  const newlyUnlocked: AchievementDef[] = [];
  let bonusXp = 0;

  const insertUnlock = db.prepare(`INSERT OR IGNORE INTO student_achievements (user_id, achievement_id, unlocked_at) VALUES (?, ?, ?)`);

  // Loop up to 2 passes so unlocked_count achievements (like Eduverse Legend) can trigger
  for (let pass = 0; pass < 2; pass++) {
    for (const def of ACHIEVEMENT_DEFS) {
      if (unlockedSet.has(def.id)) continue;
      const val = progMap[def.metric_key] ?? 0;
      if (val >= def.target_value) {
        const res = insertUnlock.run(userId, def.id, now);
        if (res.changes > 0) {
          unlockedSet.add(def.id);
          progMap.unlocked_count = unlockedSet.size;
          newlyUnlocked.push(def);
          bonusXp += def.xp_reward;
          recordXpTransaction(userId, 'achievement', `Unlocked "${def.name}" (${def.rarity})`, def.xp_reward);
        }
      }
    }
  }

  return { newlyUnlocked, bonusXp };
}

export function getAchievementsDashboard(userId: string, totalXp: number) {
  const unlockedRows = db.prepare(`SELECT achievement_id, unlocked_at FROM student_achievements WHERE user_id = ? ORDER BY unlocked_at DESC`).all(userId) as Array<{ achievement_id: string; unlocked_at: string }>;
  const unlockedMap = new Map(unlockedRows.map((r) => [r.achievement_id, r.unlocked_at]));

  const progRows = db.prepare(`SELECT metric_key, current_value FROM achievement_progress WHERE user_id = ?`).all(userId) as Array<{ metric_key: string; current_value: number }>;
  const progMap: Record<string, number> = { unlocked_count: unlockedRows.length };
  for (const r of progRows) progMap[r.metric_key] = r.current_value;

  const achievements = ACHIEVEMENT_DEFS.map((def) => {
    const unlockedAt = unlockedMap.get(def.id) ?? null;
    const current = Math.min(def.target_value, progMap[def.metric_key] ?? 0);
    const status: 'unlocked' | 'in_progress' | 'locked' = unlockedAt
      ? 'unlocked'
      : current > 0
      ? 'in_progress'
      : 'locked';
    return {
      ...def,
      current,
      status,
      unlockedAt,
    };
  });

  const transactions = db.prepare(`
    SELECT id, source, reason, xp_amount, created_at
    FROM xp_transactions
    WHERE user_id = ?
    ORDER BY id DESC
    LIMIT 25
  `).all(userId);

  const missionDefs = [
    { id: 'daily-lesson', scope: 'Daily', title: 'Lesson Explorer', desc: 'Complete 1 video lesson.', metric: 'lessons_completed', target: 1, xp: 60 },
    { id: 'daily-quiz', scope: 'Daily', title: 'Quiz Challenger', desc: 'Complete 1 QuizVerse assessment.', metric: 'quizzes_completed', target: 1, xp: 80 },
    { id: 'daily-code', scope: 'Daily', title: 'Code Builder', desc: 'Solve 1 Practice or Game Arena challenge.', metric: 'challenges_solved', target: 1, xp: 90 },
    { id: 'weekly-scholar', scope: 'Weekly', title: 'Weekly Scholar', desc: 'Complete 3 video lessons.', metric: 'lessons_completed', target: 3, xp: 200 },
    { id: 'weekly-community', scope: 'Weekly', title: 'Community Voice', desc: 'Publish 1 Community discussion.', metric: 'community_posts', target: 1, xp: 120 },
  ];
  const now = new Date();
  const dailyKey = now.toISOString().slice(0, 10);
  const claimedRows = db.prepare(`SELECT mission_id, period_key FROM mission_claims WHERE user_id = ?`).all(userId) as Array<{ mission_id: string; period_key: string }>;
  const claimedSet = new Set(claimedRows.map((r) => `${r.mission_id}:${r.period_key}`));

  const missions = missionDefs.map((m) => {
    const cur = Math.min(m.target, progMap[m.metric] ?? 0);
    return {
      ...m,
      current: cur,
      completed: cur >= m.target,
      claimed: claimedSet.has(`${m.id}:${dailyKey}`),
    };
  });

  return {
    levelInfo: calculateLevelInfo(totalXp),
    achievements,
    transactions,
    missions,
  };
}

export function claimMission(userId: string, missionId: string): number {
  const missionDefs: Record<string, { title: string; metric: string; target: number; xp: number }> = {
    'daily-lesson': { title: 'Lesson Explorer', metric: 'lessons_completed', target: 1, xp: 60 },
    'daily-quiz': { title: 'Quiz Challenger', metric: 'quizzes_completed', target: 1, xp: 80 },
    'daily-code': { title: 'Code Builder', metric: 'challenges_solved', target: 1, xp: 90 },
    'weekly-scholar': { title: 'Weekly Scholar', metric: 'lessons_completed', target: 3, xp: 200 },
    'weekly-community': { title: 'Community Voice', metric: 'community_posts', target: 1, xp: 120 },
  };
  const m = missionDefs[missionId];
  if (!m) return 0;
  const row = db.prepare(`SELECT current_value FROM achievement_progress WHERE user_id = ? AND metric_key = ?`).get(userId, m.metric) as { current_value: number } | undefined;
  if (!row || row.current_value < m.target) return 0;

  const dailyKey = new Date().toISOString().slice(0, 10);
  const now = new Date().toISOString();
  const res = db.prepare(`INSERT OR IGNORE INTO mission_claims (user_id, mission_id, period_key, xp_reward, claimed_at) VALUES (?, ?, ?, ?, ?)`)
    .run(userId, missionId, dailyKey, m.xp, now);
  if (res.changes > 0) {
    recordXpTransaction(userId, 'mission', `Mission Completed: ${m.title}`, m.xp);
    return m.xp;
  }
  return 0;
}
