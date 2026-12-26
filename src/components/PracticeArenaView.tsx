import React, { useState } from 'react';
import { Play, CheckCircle2, Lightbulb, Terminal, RotateCcw } from 'lucide-react';

interface PracticeArenaViewProps {
  onReward: (xp: number, coins: number) => Promise<void>;
}

const CHALLENGES = [
  {
    id: 'p1',
    title: 'Two Sum Index Finder',
    difficulty: 'Easy',
    xp: 75,
    prompt: 'Write a function `twoSum(nums, target)` that returns the indices of the two numbers adding up to target.',
    starter: `function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (map.has(need)) return [map.get(need), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
    hint: 'Store each visited value and its index in a hash map for O(1) complement lookup.',
    testFn: (code: string) => {
      const fn = new Function(`${code}; return twoSum([2, 7, 11, 15], 9);`);
      const res = fn();
      return Array.isArray(res) && res[0] === 0 && res[1] === 1;
    },
  },
  {
    id: 'p2',
    title: 'Valid Palindrome Normalizer',
    difficulty: 'Medium',
    xp: 100,
    prompt: 'Write `isPalindrome(str)` ignoring non-alphanumeric characters and case.',
    starter: `function isPalindrome(str) {\n  const clean = str.toLowerCase().replace(/[^a-z0-9]/g, '');\n  return clean === clean.split('').reverse().join('');\n}`,
    hint: 'Strip non-alphanumeric characters with a regex, lowercase, and compare with its reverse.',
    testFn: (code: string) => {
      const fn = new Function(`${code}; return isPalindrome("A man, a plan, a canal: Panama") && !isPalindrome("eduverse");`);
      return fn() === true;
    },
  },
];

export const PracticeArenaView: React.FC<PracticeArenaViewProps> = ({ onReward }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const challenge = CHALLENGES[selectedIdx];
  const [code, setCode] = useState(challenge.starter);
  const [output, setOutput] = useState<string | null>(null);
  const [passed, setPassed] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const switchChallenge = (idx: number) => {
    setSelectedIdx(idx);
    setCode(CHALLENGES[idx].starter);
    setOutput(null);
    setPassed(false);
    setShowHint(false);
  };

  const runTests = async () => {
    try {
      const ok = challenge.testFn(code);
      if (ok) {
        setPassed(true);
        setOutput(`All test cases passed! +${challenge.xp} XP and +15 Skill Coins awarded.`);
        await onReward(challenge.xp, 15);
      } else {
        setPassed(false);
        setOutput('Test case failed: verify your return value and edge cases.');
      }
    } catch (err) {
      setPassed(false);
      setOutput(`Runtime Error: ${err instanceof Error ? err.message : 'Invalid syntax'}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        {CHALLENGES.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            onClick={() => switchChallenge(idx)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold border transition ${
              selectedIdx === idx
                ? 'border-[#56D9EE]/60 bg-[#56D9EE]/15 text-[#56D9EE]'
                : 'border-white/10 bg-white/[0.03] text-[#F4F6FF]/75 hover:text-[#F4F6FF]'
            }`}
          >
            {c.title} ({c.difficulty})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-[#9B7BFF]/20 px-2.5 py-0.5 text-xs font-semibold text-[#9B7BFF]">
              {challenge.difficulty}
            </span>
            <span className="font-mono text-xs text-[#56D9EE]">+{challenge.xp} XP</span>
          </div>
          <h2 className="font-display text-xl font-bold text-[#F4F6FF]">{challenge.title}</h2>
          <p className="text-sm text-[#F4F6FF]/75 leading-relaxed">{challenge.prompt}</p>

          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="flex items-center gap-2 text-xs font-semibold text-[#F17BC4] hover:underline"
          >
            <Lightbulb className="h-4 w-4" />
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </button>

          {showHint && (
            <div className="rounded-xl border border-[#F17BC4]/30 bg-[#F17BC4]/10 p-3.5 text-xs text-[#F4F6FF]/85">
              {challenge.hint}
            </div>
          )}

          {output && (
            <div
              className={`rounded-xl border p-4 text-xs flex items-start gap-2.5 ${
                passed
                  ? 'border-[#56D9EE]/40 bg-[#56D9EE]/10 text-[#56D9EE]'
                  : 'border-[#F17BC4]/40 bg-[#F17BC4]/10 text-[#F17BC4]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{output}</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 glass-card rounded-3xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 bg-[#080B16]/70">
            <div className="flex items-center gap-2 text-xs font-mono text-[#56D9EE]">
              <Terminal className="h-4 w-4" />
              solution.js
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCode(challenge.starter);
                  setOutput(null);
                  setPassed(false);
                }}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[#F4F6FF]/70 hover:text-[#F4F6FF] flex items-center gap-1"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
              <button
                type="button"
                onClick={runTests}
                className="neon-btn rounded-lg px-4 py-1.5 text-xs font-semibold text-[#080B16] flex items-center gap-1.5"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> Run & Submit
              </button>
            </div>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="min-h-[300px] w-full flex-1 bg-[#080B16] p-5 font-mono text-xs sm:text-sm text-[#F4F6FF] focus:outline-none resize-none leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
};
