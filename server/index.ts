import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { readDb, writeDb, UserRecord } from './db.ts';

const app = express();
const PORT = 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'eduverse-futuristic-secret-key-2026';

app.use(cors());
app.use(express.json());

function sanitizeUser(user: UserRecord) {
  const { passwordHash, ...safe } = user;
  return safe;
}

function authMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string };
    (req as express.Request & { userId: string }).userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' });
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'eduverse-api' });
});

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    res.status(400).json({ error: 'Please provide a valid name, email, and password (min 6 characters).' });
    return;
  }
  const db = readDb();
  const normalizedEmail = email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }
  const newUser: UserRecord = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: bcrypt.hashSync(password, 10),
    avatarColor: 'from-[#9B7BFF] to-[#56D9EE]',
    role: 'Rising Scholar',
    xp: 250,
    streak: 1,
    dailyGoalMinutes: 30,
    dailyProgressMinutes: 5,
    skillCoins: 100,
    completedLessons: [],
    bookmarkedNotes: [],
    unlockedBadges: ['first-spark'],
    teachSkills: ['JavaScript'],
    learnSkills: ['UI/UX Design', 'Python'],
    blockedUsers: [],
    quizHistory: [],
    settings: {
      soundEffects: true,
      dailyReminders: true,
      publicProfile: true,
      reducedMotion: false,
      preferredDifficulty: 'Beginner',
    },
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  writeDb(db);
  const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: sanitizeUser(newUser) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email?.trim() || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }
  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/oauth', (req, res) => {
  const { provider } = req.body as { provider?: 'google' | 'github' };
  const db = readDb();
  const demoUser = db.users[0];
  const token = jwt.sign({ userId: demoUser.id, provider }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: sanitizeUser(demoUser) });
});

app.get('/api/me', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({
    user: sanitizeUser(user),
    skillRequests: db.skillRequests,
    communityPosts: db.communityPosts,
  });
});

app.post('/api/progress/lesson', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const { lessonId, xp = 50, minutes = 10 } = req.body as { lessonId: string; xp?: number; minutes?: number };
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  if (!user.completedLessons.includes(lessonId)) {
    user.completedLessons.push(lessonId);
    user.xp += xp;
    user.dailyProgressMinutes = Math.min(user.dailyGoalMinutes + 30, user.dailyProgressMinutes + minutes);
    if (user.completedLessons.length >= 5 && !user.unlockedBadges.includes('lesson-sprinter')) {
      user.unlockedBadges.push('lesson-sprinter');
    }
  }
  writeDb(db);
  res.json({ user: sanitizeUser(user) });
});

app.post('/api/notes/bookmark', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const { noteId } = req.body as { noteId: string };
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  if (user.bookmarkedNotes.includes(noteId)) {
    user.bookmarkedNotes = user.bookmarkedNotes.filter((id) => id !== noteId);
  } else {
    user.bookmarkedNotes.push(noteId);
  }
  writeDb(db);
  res.json({ user: sanitizeUser(user) });
});

app.post('/api/quizzes/submit', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const { quizTitle, topic, score, total, difficulty } = req.body as {
    quizTitle: string;
    topic: string;
    score: number;
    total: number;
    difficulty: string;
  };
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const xpEarned = score * 30 + (score === total ? 50 : 0);
  user.xp += xpEarned;
  user.skillCoins += score * 5;
  user.dailyProgressMinutes += 8;
  user.quizHistory.unshift({
    id: `qh-${Date.now()}`,
    quizTitle,
    topic,
    score,
    total,
    xpEarned,
    difficulty,
    date: new Date().toISOString().slice(0, 10),
  });
  if (score === total && !user.unlockedBadges.includes('quiz-master')) {
    user.unlockedBadges.push('quiz-master');
  }
  writeDb(db);
  res.json({ user: sanitizeUser(user), xpEarned });
});

app.post('/api/games/reward', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const { xp = 80, coins = 15, badgeId } = req.body as { xp?: number; coins?: number; badgeId?: string };
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  user.xp += xp;
  user.skillCoins += coins;
  user.dailyProgressMinutes += 5;
  if (badgeId && !user.unlockedBadges.includes(badgeId)) {
    user.unlockedBadges.push(badgeId);
  }
  writeDb(db);
  res.json({ user: sanitizeUser(user) });
});

app.put('/api/skills/profile', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const { teachSkills, learnSkills } = req.body as { teachSkills: string[]; learnSkills: string[] };
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  user.teachSkills = teachSkills;
  user.learnSkills = learnSkills;
  writeDb(db);
  res.json({ user: sanitizeUser(user) });
});

app.post('/api/skills/request', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const { toPeerId, toPeerName, teachSkill, learnSkill, message } = req.body as {
    toPeerId: string;
    toPeerName: string;
    teachSkill: string;
    learnSkill: string;
    message: string;
  };
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const newReq = {
    id: `sr-${Date.now()}`,
    fromUserId: user.id,
    fromUserName: user.name,
    toPeerId,
    toPeerName,
    teachSkill,
    learnSkill,
    message,
    status: 'pending' as const,
    createdAt: new Date().toISOString(),
  };
  db.skillRequests.unshift(newReq);
  writeDb(db);
  res.status(201).json({ request: newReq, skillRequests: db.skillRequests });
});

app.patch('/api/skills/request/:id', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const { id } = req.params;
  const { status, rating, review } = req.body as {
    status?: 'accepted' | 'completed';
    rating?: number;
    review?: string;
  };
  const db = readDb();
  const item = db.skillRequests.find((r) => r.id === id);
  const user = db.users.find((u) => u.id === userId);
  if (!item || !user) {
    res.status(404).json({ error: 'Request not found' });
    return;
  }
  if (status) item.status = status;
  if (rating) item.rating = rating;
  if (review) item.review = review;
  if (status === 'completed') {
    user.skillCoins += 35;
    user.xp += 120;
    if (!user.unlockedBadges.includes('skill-mentor')) {
      user.unlockedBadges.push('skill-mentor');
    }
  }
  writeDb(db);
  res.json({ skillRequests: db.skillRequests, user: sanitizeUser(user) });
});

app.post('/api/moderation/block', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const { targetId, targetName, reason } = req.body as { targetId: string; targetName: string; reason?: string };
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  if (!user.blockedUsers.includes(targetId)) {
    user.blockedUsers.push(targetId);
  }
  if (reason) {
    db.reports.push({
      id: `rep-${Date.now()}`,
      reporterId: userId,
      targetId,
      targetName,
      reason,
      createdAt: new Date().toISOString(),
    });
  }
  writeDb(db);
  res.json({ user: sanitizeUser(user) });
});

app.post('/api/community/posts', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const { title, content, tag } = req.body as { title: string; content: string; tag: string };
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const post = {
    id: `post-${Date.now()}`,
    authorId: user.id,
    authorName: user.name,
    authorBadge: user.role,
    title,
    content,
    tag,
    likes: 1,
    replies: [],
    createdAt: new Date().toISOString(),
  };
  db.communityPosts.unshift(post);
  user.xp += 25;
  writeDb(db);
  res.status(201).json({ communityPosts: db.communityPosts, user: sanitizeUser(user) });
});

app.post('/api/community/posts/:id/like', authMiddleware, (req, res) => {
  const db = readDb();
  const post = db.communityPosts.find((p) => p.id === req.params.id);
  if (post) {
    post.likes += 1;
    writeDb(db);
  }
  res.json({ communityPosts: db.communityPosts });
});

app.put('/api/settings', authMiddleware, (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const { name, role, dailyGoalMinutes, settings } = req.body as Partial<UserRecord>;
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  if (name) user.name = name;
  if (role) user.role = role;
  if (typeof dailyGoalMinutes === 'number') user.dailyGoalMinutes = dailyGoalMinutes;
  if (settings) user.settings = { ...user.settings, ...settings };
  writeDb(db);
  res.json({ user: sanitizeUser(user) });
});

app.listen(PORT, () => {
  console.log(`Eduverse API running on http://localhost:${PORT}`);
});
