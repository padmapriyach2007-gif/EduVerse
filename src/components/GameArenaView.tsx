import React, { useState } from 'react';
import { Gamepad2, Bug, Terminal, Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';

interface GameArenaViewProps {
  onReward: (xp: number, coins: number, badgeId?: string) => Promise<void>;
}

const OUTPUT_QUESTIONS = [
  {
    code: `const arr = [1, 2, 3];\nconst res = arr.map(x => x * 2).filter(x => x > 2);\nconsole.log(res.length);`,
    options: ['1', '2', '3', 'Undefined'],
    answer: 1,
  },
  {
    code: `let a = 5;\nlet b = a++;\nconsole.log(a + b);`,
    options: ['10', '11', '12', '9'],
    answer: 1,
  },
];

const DEBUG_CHALLENGES = [
  {
    title: 'Fix Infinite Loop in Binary Search',
    buggy: `while (left <= right) {\n  const mid = Math.floor((left + right) / 2);\n  if (nums[mid] === target) return mid;\n  if (nums[mid] < target) left = mid;\n  else right = mid - 1;\n}`,
    options: [
      'Change `left = mid` to `left = mid + 1`',
      'Change `right = mid - 1` to `right = mid`',
      'Change `left <= right` to `left < right`',
    ],
    answer: 0,
  },
];

const MEMORY_PAIRS = [
  { id: 1, text: 'O(1)', pair: 'HashMap Lookup' },
  { id: 2, text: 'HashMap Lookup', pair: 'O(1)' },
  { id: 3, text: 'FIFO', pair: 'Queue' },
  { id: 4, text: 'Queue', pair: 'FIFO' },
  { id: 5, text: 'LIFO', pair: 'Stack' },
  { id: 6, text: 'Stack', pair: 'LIFO' },
];

export const GameArenaView: React.FC<GameArenaViewProps> = ({ onReward }) => {
  const [activeGame, setActiveGame] = useState<'output' | 'debug' | 'memory'>('output');
  const [outIdx, setOutIdx] = useState(0);
  const [outFeedback, setOutFeedback] = useState<string | null>(null);
  const [debugFeedback, setDebugFeedback] = useState<string | null>(null);

  // Memory game state
  const [cards, setCards] = useState(() =>
    [...MEMORY_PAIRS].sort(() => Math.random() - 0.5)
  );
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [memoryWon, setMemoryWon] = useState(false);

  const handleOutputGuess = async (idx: number) => {
    const q = OUTPUT_QUESTIONS[outIdx];
    if (idx === q.answer) {
      setOutFeedback('Correct! +80 XP & +15 Skill Coins earned.');
      await onReward(80, 15, 'code-ninja');
    } else {
      setOutFeedback('Not quite — trace each variable step-by-step and try again.');
    }
  };

  const handleDebugGuess = async (idx: number) => {
    if (idx === DEBUG_CHALLENGES[0].answer) {
      setDebugFeedback('Bug squashed! `left = mid + 1` prevents infinite loops. +100 XP!');
      await onReward(100, 20, 'code-ninja');
    } else {
      setDebugFeedback('That bug still lingers. Check how `left` advances when `nums[mid] < target`.');
    }
  };

  const flipCard = async (index: number) => {
    if (flipped.includes(index) || matched.includes(index) || flipped.length === 2) return;
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);
    if (nextFlipped.length === 2) {
      const [a, b] = nextFlipped;
      if (cards[a].pair === cards[b].text) {
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === cards.length) {
          setMemoryWon(true);
          await onReward(120, 25, 'code-ninja');
        }
      } else {
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  const resetMemory = () => {
    setCards([...MEMORY_PAIRS].sort(() => Math.random() - 0.5));
    setFlipped([]);
    setMatched([]);
    setMemoryWon(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { id: 'output', title: 'Output Predictor', desc: 'Predict exact console output', icon: Terminal },
          { id: 'debug', title: 'Bug Hunter', desc: 'Spot & fix subtle code bugs', icon: Bug },
          { id: 'memory', title: 'Concept Memory Grid', desc: 'Match CS terms & complexities', icon: Gamepad2 },
        ].map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActiveGame(g.id as typeof activeGame)}
            className={`glass-card text-left rounded-2xl p-5 border transition ${
              activeGame === g.id
                ? 'border-[#56D9EE]/60 bg-[#56D9EE]/10'
                : 'border-white/10 hover:border-[#9B7BFF]/40'
            }`}
          >
            <g.icon className="h-5 w-5 text-[#56D9EE] mb-2" />
            <h3 className="font-display text-base font-bold text-[#F4F6FF]">{g.title}</h3>
            <p className="text-xs text-[#F4F6FF]/60 mt-1">{g.desc}</p>
          </button>
        ))}
      </div>

      {activeGame === 'output' && (
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5 max-w-3xl">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#F4F6FF]">
              Programming Output Prediction
            </h2>
            <button
              type="button"
              onClick={() => {
                setOutIdx((i) => (i + 1) % OUTPUT_QUESTIONS.length);
                setOutFeedback(null);
              }}
              className="text-xs text-[#56D9EE] hover:underline"
            >
              Next Snippet →
            </button>
          </div>
          <pre className="rounded-2xl border border-white/10 bg-[#080B16] p-5 font-mono text-sm text-[#56D9EE] overflow-x-auto">
            <code>{OUTPUT_QUESTIONS[outIdx].code}</code>
          </pre>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {OUTPUT_QUESTIONS[outIdx].options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleOutputGuess(idx)}
                className="rounded-xl border border-white/10 bg-white/[0.03] py-3 text-sm font-mono font-semibold text-[#F4F6FF] hover:border-[#56D9EE]/60 transition"
              >
                {opt}
              </button>
            ))}
          </div>
          {outFeedback && (
            <div className="rounded-xl border border-[#56D9EE]/30 bg-[#56D9EE]/10 p-3.5 text-xs text-[#56D9EE] flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              {outFeedback}
            </div>
          )}
        </div>
      )}

      {activeGame === 'debug' && (
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5 max-w-3xl">
          <h2 className="font-display text-xl font-bold text-[#F4F6FF]">
            {DEBUG_CHALLENGES[0].title}
          </h2>
          <pre className="rounded-2xl border border-white/10 bg-[#080B16] p-5 font-mono text-sm text-[#F17BC4] overflow-x-auto">
            <code>{DEBUG_CHALLENGES[0].buggy}</code>
          </pre>
          <div className="space-y-2.5">
            {DEBUG_CHALLENGES[0].options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleDebugGuess(idx)}
                className="w-full text-left rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-sm text-[#F4F6FF] hover:border-[#9B7BFF]/50 transition"
              >
                {opt}
              </button>
            ))}
          </div>
          {debugFeedback && (
            <div className="rounded-xl border border-[#9B7BFF]/30 bg-[#9B7BFF]/10 p-3.5 text-xs text-[#F4F6FF]">
              {debugFeedback}
            </div>
          )}
        </div>
      )}

      {activeGame === 'memory' && (
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5 max-w-3xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#F4F6FF]">Concept Memory Grid</h2>
              <p className="text-xs text-[#F4F6FF]/60">Match each CS concept with its pair to earn +120 XP</p>
            </div>
            <button
              type="button"
              onClick={resetMemory}
              className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-[#F4F6FF]/80 hover:text-[#56D9EE] flex items-center gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Shuffle
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {cards.map((card, idx) => {
              const isOpen = flipped.includes(idx) || matched.includes(idx);
              return (
                <button
                  key={`${card.id}-${idx}`}
                  type="button"
                  onClick={() => flipCard(idx)}
                  className={`h-24 rounded-2xl border p-3 text-sm font-semibold transition-all ${
                    matched.includes(idx)
                      ? 'border-[#56D9EE] bg-[#56D9EE]/15 text-[#56D9EE]'
                      : isOpen
                      ? 'border-[#9B7BFF] bg-[#9B7BFF]/20 text-[#F4F6FF]'
                      : 'border-white/10 bg-[#080B16]/80 text-[#F4F6FF]/35 hover:border-[#9B7BFF]/40'
                  }`}
                >
                  {isOpen ? card.text : '?'}
                </button>
              );
            })}
          </div>

          {memoryWon && (
            <div className="rounded-xl border border-[#56D9EE]/40 bg-[#56D9EE]/15 p-4 text-sm text-[#56D9EE] flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              All pairs matched! +120 XP and +25 Skill Coins awarded.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
