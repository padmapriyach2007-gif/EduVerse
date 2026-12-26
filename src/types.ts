export type NavSection =
  | 'overview'
  | 'video'
  | 'notes'
  | 'practice'
  | 'quizverse'
  | 'games'
  | 'skill-exchange'
  | 'ai-tutor'
  | 'community'
  | 'achievements'
  | 'settings';

export interface AvatarConfig {
  bodyStyle: 'Classic' | 'Athletic' | 'Chibi' | 'Cyber';
  skinTone: string;
  faceShape: 'Round' | 'Oval' | 'Square';
  eyeStyle: 'Bright' | 'Happy' | 'Focused' | 'Starry';
  eyeColor: string;
  eyebrowStyle: 'Natural' | 'Arched' | 'Bold';
  mouthStyle: 'Smile' | 'Grin' | 'Cool' | 'Cheerful';
  hairStyle: 'ShortWave' | 'Spiky' | 'Bob' | 'Curly' | 'Ponytail' | 'Buzz';
  hairColor: string;
  clothing: 'T-Shirt' | 'Hoodie' | 'Jacket' | 'StudentUniform' | 'GamingJersey' | 'CodeNinjaHoodie';
  clothingColor: string;
  accessory: 'None' | 'Glasses' | 'Sunglasses' | 'Headphones' | 'Cap' | 'Backpack' | 'ScholarGlasses' | 'LightningHeadphones';
  special: 'None' | 'SilverCrown' | 'GoldenCrown' | 'PlatinumCrown' | 'AchievementMedal' | 'GamingWings' | 'FireAura' | 'PlatinumFireAura' | 'MagicalSparkles';
  pose: 'Front' | 'Wave' | 'Victory';
  zoom: number;
}

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  bodyStyle: 'Classic',
  skinTone: '#F6C6A5',
  faceShape: 'Oval',
  eyeStyle: 'Bright',
  eyeColor: '#38BDF8',
  eyebrowStyle: 'Natural',
  mouthStyle: 'Smile',
  hairStyle: 'ShortWave',
  hairColor: '#1E1B4B',
  clothing: 'Hoodie',
  clothingColor: '#7C3AED',
  accessory: 'Headphones',
  special: 'None',
  pose: 'Front',
  zoom: 1,
};

export interface UserProfile {
  id: string;
  name: string;
  email: string;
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
    avatar?: string;
    avatarConfig?: AvatarConfig;
    language?: string;
    learningStyle?: 'Visual' | 'Reading' | 'Video' | 'Hands-on';
    learningPace?: 'Relaxed' | 'Normal' | 'Intensive';
    weeklyGoalHours?: number;
    reminderTime?: string;
    pomodoroMinutes?: number;
    breakMinutes?: number;
    focusMode?: boolean;
    notifAssignments?: boolean;
    notifQuizzes?: boolean;
    notifAchievements?: boolean;
    notifWeeklyReport?: boolean;
    notifEmail?: boolean;
    notifPush?: boolean;
    themeMode?: 'Dark' | 'Light' | 'System';
    accentColor?: string;
    fontSize?: 'Small' | 'Medium' | 'Large';
    density?: 'Compact' | 'Comfortable' | 'Spacious';
    quizQuestions?: number;
    quizTimer?: boolean;
    quizInstantAnswers?: boolean;
    quizRetakes?: boolean;
    quizRandomize?: boolean;
    quizExplanations?: boolean;
    quizPassingScore?: number;
    twoFactor?: boolean;
    profileVisibility?: 'Public' | 'Peers Only' | 'Private';
  };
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

export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  xp: number;
  videoUrl: string;
  summary: string;
}

export interface Course {
  id: string;
  title: string;
  instructor: string;
  category: 'Web Dev' | 'DSA & Algorithms' | 'AI & ML' | 'UI/UX Design' | 'System Design';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  rating: number;
  students: string;
  thumbnailGradient: string;
  description: string;
  lessons: CourseLesson[];
}

export interface StudyNote {
  id: string;
  title: string;
  topic: 'DSA' | 'React' | 'Python' | 'System Design' | 'AI/ML';
  readTime: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  keyConcepts: string[];
  codeLanguage: string;
  codeExample: string;
  content: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizSet {
  id: string;
  title: string;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  timeLimitSec: number;
  xpReward: number;
  questions: QuizQuestion[];
}

export interface SkillPeer {
  id: string;
  name: string;
  avatarGradient: string;
  title: string;
  teachSkills: string[];
  learnSkills: string[];
  rating: number;
  sessionsCompleted: number;
  bio: string;
  online: boolean;
}

export interface BadgeItem {
  id: string;
  name: string;
  description: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  xpBonus: number;
  icon: string;
}
