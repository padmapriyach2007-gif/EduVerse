import { Course, StudyNote, QuizSet, SkillPeer, BadgeItem } from '../types';

export const COURSES: Course[] = [
  {
    id: 'course-1',
    title: 'Full-Stack React 19 & TypeScript Architecture',
    instructor: 'Dr. Elena Vance',
    category: 'Web Dev',
    level: 'Intermediate',
    rating: 4.9,
    students: '18.4k',
    thumbnailGradient: 'from-[#9B7BFF]/40 via-[#101629] to-[#56D9EE]/30',
    description: 'Master concurrent rendering, custom hooks, type-safe state machines, and scalable frontend patterns.',
    lessons: [
      {
        id: 'vid-1-1',
        title: 'Modern Component Composition & Render Pipelines',
        duration: '14:20',
        xp: 60,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        summary: 'Learn how React 19 schedules renders, batches updates, and keeps UI interactions silky smooth at 60fps.',
      },
      {
        id: 'vid-1-2',
        title: 'Type-Safe Custom Hooks & Generics',
        duration: '18:45',
        xp: 75,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        summary: 'Build reusable hooks with discriminated unions and strict TypeScript inference.',
      },
      {
        id: 'vid-1-3',
        title: 'Optimistic UI & Resilient API Syncing',
        duration: '21:10',
        xp: 90,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        summary: 'Implement instant optimistic updates with rollback safety and clean error boundaries.',
      },
    ],
  },
  {
    id: 'course-2',
    title: 'Data Structures & Graph Algorithms Mastery',
    instructor: 'Arjun Patel',
    category: 'DSA & Algorithms',
    level: 'Advanced',
    rating: 4.95,
    students: '24.1k',
    thumbnailGradient: 'from-[#56D9EE]/35 via-[#101629] to-[#9B7BFF]/35',
    description: 'Crack technical interviews with visual intuition for Trees, Graphs, Dynamic Programming, and Tries.',
    lessons: [
      {
        id: 'vid-2-1',
        title: 'BFS, DFS & Shortest Path Intuition',
        duration: '16:30',
        xp: 80,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
        summary: 'Compare breadth-first and depth-first traversal with real-world routing examples.',
      },
      {
        id: 'vid-2-2',
        title: 'Dynamic Programming: From Recursion to Tabulation',
        duration: '24:05',
        xp: 100,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        summary: 'Turn exponential backtracking into O(N*M) DP tables step-by-step.',
      },
    ],
  },
  {
    id: 'course-3',
    title: 'Futuristic UI/UX & Design Systems',
    instructor: 'Maya Lin',
    category: 'UI/UX Design',
    level: 'Beginner',
    rating: 4.88,
    students: '12.9k',
    thumbnailGradient: 'from-[#F17BC4]/35 via-[#101629] to-[#9B7BFF]/35',
    description: 'Design cohesive dark-mode interfaces, glassmorphism tokens, micro-interactions, and accessible layouts.',
    lessons: [
      {
        id: 'vid-3-1',
        title: 'Color Hierarchy, Contrast & Neon Glows',
        duration: '12:50',
        xp: 55,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
        summary: 'Balance deep navy surfaces with high-contrast typography and restrained accent glows.',
      },
      {
        id: 'vid-3-2',
        title: 'Micro-Animations & Spatial Feedback',
        duration: '15:40',
        xp: 70,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
        summary: 'Craft purposeful transitions that guide user attention without visual noise.',
      },
    ],
  },
  {
    id: 'course-4',
    title: 'Applied Neural Networks & LLM Engineering',
    instructor: 'Dr. Kenji Sato',
    category: 'AI & ML',
    level: 'Intermediate',
    rating: 4.92,
    students: '15.7k',
    thumbnailGradient: 'from-[#9B7BFF]/35 via-[#101629] to-[#F17BC4]/30',
    description: 'Understand transformers, embeddings, vector retrieval, and prompt evaluation from first principles.',
    lessons: [
      {
        id: 'vid-4-1',
        title: 'Attention Mechanisms & Token Embeddings',
        duration: '19:15',
        xp: 85,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        summary: 'Visualize self-attention matrices and how context flows through transformer blocks.',
      },
    ],
  },
];

export const STUDY_NOTES: StudyNote[] = [
  {
    id: 'note-dsa-1',
    title: 'Sliding Window & Two-Pointer Patterns',
    topic: 'DSA',
    readTime: '6 min read',
    difficulty: 'Intermediate',
    summary: 'Eliminate nested loops on contiguous subarrays and strings by maintaining a dynamic window invariant.',
    keyConcepts: [
      'Fixed-size vs variable-size sliding window',
      'O(N) amortized time complexity',
      'Frequency hash maps for substring matching',
      'Shrinking left pointer when constraint breaks',
    ],
    codeLanguage: 'python',
    codeExample: `def longest_unique_substring(s: str) -> int:
    seen = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in seen and seen[ch] >= left:
            left = seen[ch] + 1
        seen[ch] = right
        best = max(best, right - left + 1)
    return best`,
    content:
      'Whenever a problem asks for the longest, shortest, or count of contiguous subarrays/substrings satisfying a condition, check if expanding the right pointer and shrinking the left pointer preserves monotonicity.',
  },
  {
    id: 'note-react-1',
    title: 'React Reconciliation & Key Stability',
    topic: 'React',
    readTime: '5 min read',
    difficulty: 'Beginner',
    summary: 'Understand how React diffs fiber trees and why stable keys prevent state corruption in dynamic lists.',
    keyConcepts: [
      'Virtual DOM Fiber tree diffing',
      'Element type matching vs key matching',
      'Why array index keys break stateful inputs',
      'Memoizing expensive subtrees cleanly',
    ],
    codeLanguage: 'tsx',
    codeExample: `// Always use stable domain IDs as keys
{lessons.map((lesson) => (
  <LessonRow
    key={lesson.id}
    lesson={lesson}
    onComplete={handleComplete}
  />
))}`,
    content:
      'React compares element types at the same tree position. When rendering lists, keys tell React which item moved, stayed, or was removed so component state stays attached to the right entity.',
  },
  {
    id: 'note-python-1',
    title: 'Asyncio Event Loop & Coroutines',
    topic: 'Python',
    readTime: '7 min read',
    difficulty: 'Intermediate',
    summary: 'Write high-concurrency I/O pipelines in Python using async/await, Tasks, and asyncio.gather.',
    keyConcepts: [
      'Cooperative multitasking on a single thread',
      'await yields control back to the event loop',
      'Concurrent execution with asyncio.gather',
      'Avoiding blocking calls inside coroutines',
    ],
    codeLanguage: 'python',
    codeExample: `import asyncio

async def fetch_module(name: str) -> str:
    await asyncio.sleep(0.2)
    return f"Loaded {name}"

async def main():
    results = await asyncio.gather(
        fetch_module("Video"),
        fetch_module("Quizzes"),
    )
    print(results)`,
    content:
      'Unlike OS threads, coroutines switch only at explicit await points, making concurrent network I/O lightweight and free of race conditions on shared memory.',
  },
  {
    id: 'note-sys-1',
    title: 'Rate Limiting: Token Bucket vs Sliding Window',
    topic: 'System Design',
    readTime: '8 min read',
    difficulty: 'Advanced',
    summary: 'Protect distributed APIs from traffic spikes using Redis-backed rate limiters.',
    keyConcepts: [
      'Token Bucket allows controlled bursts',
      'Leaky Bucket smooths output rate',
      'Sliding Window Log eliminates boundary spikes',
      'Atomic Lua scripts in Redis',
    ],
    codeLanguage: 'typescript',
    codeExample: `function allowRequest(bucket: { tokens: number; lastRefill: number }, ratePerSec: number, capacity: number) {
  const now = Date.now();
  const elapsed = (now - bucket.lastRefill) / 1000;
  bucket.tokens = Math.min(capacity, bucket.tokens + elapsed * ratePerSec);
  bucket.lastRefill = now;
  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    return true;
  }
  return false;
}`,
    content:
      'Token Bucket is the industry standard for API gateways because it supports short legitimate bursts while enforcing a strict long-term average rate.',
  },
  {
    id: 'note-ai-1',
    title: 'Vector Embeddings & Cosine Similarity',
    topic: 'AI/ML',
    readTime: '6 min read',
    difficulty: 'Intermediate',
    summary: 'Power semantic search and RAG pipelines by comparing high-dimensional meaning vectors.',
    keyConcepts: [
      'Dense embeddings capture semantic meaning',
      'Cosine similarity measures angle, not magnitude',
      'Chunking strategies for RAG retrieval',
      'Hybrid lexical + vector ranking',
    ],
    codeLanguage: 'python',
    codeExample: `import math

def cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    return dot / (norm_a * norm_b)`,
    content:
      'When documents and queries are embedded into the same vector space, nearest-neighbor search finds conceptually related passages even when exact keywords differ.',
  },
];

export const QUIZ_SETS: QuizSet[] = [
  {
    id: 'quiz-js',
    title: 'Async JavaScript & Event Loop',
    topic: 'JavaScript',
    difficulty: 'Intermediate',
    timeLimitSec: 90,
    xpReward: 150,
    questions: [
      {
        id: 'q1',
        question: 'Which queue has higher priority in the JavaScript Event Loop after the call stack empties?',
        options: ['Macrotask queue (setTimeout)', 'Microtask queue (Promise.then)', 'Animation frame queue', 'I/O callback queue'],
        correctIndex: 1,
        explanation: 'Microtasks (Promises, queueMicrotask) are drained completely before the next macrotask runs.',
      },
      {
        id: 'q2',
        question: 'What does an async function always return?',
        options: ['The raw return value', 'A Generator', 'A Promise', 'Undefined'],
        correctIndex: 2,
        explanation: 'Any value returned from an async function is automatically wrapped in a resolved Promise.',
      },
      {
        id: 'q3',
        question: 'Which Promise combinator rejects as soon as any input promise rejects?',
        options: ['Promise.allSettled', 'Promise.all', 'Promise.any', 'Promise.resolve'],
        correctIndex: 1,
        explanation: 'Promise.all short-circuits and rejects immediately when any promise in the iterable rejects.',
      },
      {
        id: 'q4',
        question: 'What is the output order of: console.log(1); setTimeout(() => console.log(2), 0); Promise.resolve().then(() => console.log(3)); console.log(4);',
        options: ['1, 2, 3, 4', '1, 4, 2, 3', '1, 4, 3, 2', '1, 3, 4, 2'],
        correctIndex: 2,
        explanation: 'Synchronous logs (1, 4) run first, then microtasks (3), then macrotasks (2).',
      },
    ],
  },
  {
    id: 'quiz-dsa',
    title: 'Trees, Graphs & Complexity',
    topic: 'DSA',
    difficulty: 'Advanced',
    timeLimitSec: 120,
    xpReward: 200,
    questions: [
      {
        id: 'qd1',
        question: 'Which traversal of a Binary Search Tree yields elements in sorted ascending order?',
        options: ['Pre-order', 'In-order', 'Post-order', 'Level-order'],
        correctIndex: 1,
        explanation: 'In-order traversal visits Left -> Root -> Right, producing sorted values in a BST.',
      },
      {
        id: 'qd2',
        question: 'What is the time complexity of finding the shortest path in an unweighted graph using BFS?',
        options: ['O(V + E)', 'O(V * E)', 'O(V log V)', 'O(E^2)'],
        correctIndex: 0,
        explanation: 'BFS visits each vertex and edge at most once, giving O(V + E) time complexity.',
      },
      {
        id: 'qd3',
        question: 'Which data structure is best suited for implementing Dijkstra’s algorithm efficiently?',
        options: ['Stack', 'Min-Heap / Priority Queue', 'Hash Set', 'Doubly Linked List'],
        correctIndex: 1,
        explanation: 'A Min-Heap retrieves the unvisited vertex with the smallest tentative distance in O(log V).',
      },
    ],
  },
  {
    id: 'quiz-uiux',
    title: 'Modern UI/UX & Accessibility',
    topic: 'UI/UX',
    difficulty: 'Beginner',
    timeLimitSec: 75,
    xpReward: 120,
    questions: [
      {
        id: 'qu1',
        question: 'What is the minimum WCAG AA contrast ratio recommended for normal body text?',
        options: ['2.5 : 1', '3.0 : 1', '4.5 : 1', '7.0 : 1'],
        correctIndex: 2,
        explanation: 'WCAG AA requires at least 4.5:1 contrast for normal text and 3:1 for large text.',
      },
      {
        id: 'qu2',
        question: 'Which spacing grid system is most widely used for consistent responsive layouts?',
        options: ['5px base grid', '8px base grid', '13px base grid', '17px base grid'],
        correctIndex: 1,
        explanation: 'An 8px spatial grid scales cleanly across standard screen densities and breakpoints.',
      },
      {
        id: 'qu3',
        question: 'Why should interactive icon-only buttons include an aria-label?',
        options: ['To improve CSS specificity', 'To expose an accessible name to screen readers', 'To speed up DOM painting', 'To enable keyboard tabbing'],
        correctIndex: 1,
        explanation: 'Screen readers rely on aria-label or visible text to announce the purpose of icon buttons.',
      },
    ],
  },
];

export const SKILL_PEERS: SkillPeer[] = [
  {
    id: 'peer-maya',
    name: 'Maya Lin',
    avatarGradient: 'from-[#F17BC4] to-[#9B7BFF]',
    title: 'Senior Product Designer',
    teachSkills: ['UI/UX Design', 'Figma Systems', 'CSS Motion'],
    learnSkills: ['Python', 'Data Structures', 'FastAPI'],
    rating: 4.95,
    sessionsCompleted: 38,
    bio: 'Product designer crafting dark-mode SaaS interfaces. Looking to sharpen my Python backend & algorithm skills!',
    online: true,
  },
  {
    id: 'peer-arjun',
    name: 'Arjun Patel',
    avatarGradient: 'from-[#56D9EE] to-[#9B7BFF]',
    title: 'Algorithms & Systems Mentor',
    teachSkills: ['System Design', 'Graph Algorithms', 'C++'],
    learnSkills: ['TypeScript', 'WebGL', 'UI/UX Design'],
    rating: 4.9,
    sessionsCompleted: 52,
    bio: 'Competitive programmer & distributed systems engineer. Happy to pair on DP, graphs, or system design.',
    online: true,
  },
  {
    id: 'peer-sofia',
    name: 'Sofia Alvarez',
    avatarGradient: 'from-[#9B7BFF] to-[#56D9EE]',
    title: 'AI & ML Engineer',
    teachSkills: ['PyTorch', 'LLM RAG', 'Python'],
    learnSkills: ['React', 'TypeScript', 'UI/UX Design'],
    rating: 4.88,
    sessionsCompleted: 27,
    bio: 'Building retrieval-augmented AI apps. Would love to trade ML fundamentals for frontend architecture tips.',
    online: false,
  },
  {
    id: 'peer-devon',
    name: 'Devon Brooks',
    avatarGradient: 'from-[#56D9EE] to-[#F17BC4]',
    title: 'Creative Technologist',
    teachSkills: ['WebGL', 'Three.js', 'Shaders'],
    learnSkills: ['Python', 'Data Structures'],
    rating: 4.82,
    sessionsCompleted: 19,
    bio: 'Turning math into interactive 3D web experiences. Always down for a 1-on-1 creative coding swap!',
    online: true,
  },
];

export const BADGES: BadgeItem[] = [
  { id: 'first-spark', name: 'First Spark', description: 'Joined Eduverse and started your learning journey.', rarity: 'Common', xpBonus: 50, icon: 'Sparkles' },
  { id: 'streak-7', name: '7-Day Velocity', description: 'Maintained a 7-day continuous learning streak.', rarity: 'Rare', xpBonus: 150, icon: 'Flame' },
  { id: 'quiz-master', name: 'QuizVerse Ace', description: 'Scored 100% on a timed QuizVerse challenge.', rarity: 'Epic', xpBonus: 250, icon: 'Trophy' },
  { id: 'code-ninja', name: 'Code Ninja', description: 'Solved debugging & output challenges in Game Arena.', rarity: 'Rare', xpBonus: 180, icon: 'Terminal' },
  { id: 'lesson-sprinter', name: 'Lesson Sprinter', description: 'Completed 5+ video lessons across courses.', rarity: 'Rare', xpBonus: 200, icon: 'PlayCircle' },
  { id: 'skill-mentor', name: 'Peer Mentor', description: 'Completed a 1-on-1 Skill Exchange session.', rarity: 'Legendary', xpBonus: 350, icon: 'Handshake' },
];

export const WEEKLY_LEADERBOARD = [
  { rank: 1, name: 'Arjun Patel', xp: 6420, streak: 29, badge: 'Algo Grandmaster' },
  { rank: 2, name: 'Maya Lin', xp: 5890, streak: 21, badge: 'Design Mentor' },
  { rank: 3, name: 'Alex Mercer', xp: 4850, streak: 14, badge: 'Full-Stack Explorer', isCurrentUser: true },
  { rank: 4, name: 'Sofia Alvarez', xp: 4310, streak: 11, badge: 'AI Builder' },
  { rank: 5, name: 'Devon Brooks', xp: 3740, streak: 9, badge: 'Shader Wizard' },
];
