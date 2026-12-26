import React, { useEffect, useState } from 'react';
import {
  Timer,
  BrainCircuit,
  Trophy,
  Sparkles,
  CheckCircle2,
  XCircle,
  History,
  Wand2,
} from 'lucide-react';
import { QuizSet, UserProfile } from '../types';
import { QUIZ_SETS, WEEKLY_LEADERBOARD } from '../data/eduverseData';

interface QuizVerseViewProps {
  user: UserProfile;
  onSubmitQuiz: (payload: {
    quizTitle: string;
    topic: string;
    score: number;
    total: number;
    difficulty: string;
  }) => Promise<number>;
}

export const QuizVerseView: React.FC<QuizVerseViewProps> = ({ user, onSubmitQuiz }) => {
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [activeQuiz, setActiveQuiz] = useState<QuizSet | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [aiTopic, setAiTopic] = useState('');
  const [tab, setTab] = useState<'quizzes' | 'history' | 'leaderboard'>('quizzes');

  useEffect(() => {
    if (!activeQuiz || finished) return;
    if (timeLeft <= 0) {
      finishQuiz(score);
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, finished, timeLeft]);

  const startQuiz = (quiz: QuizSet) => {
    setActiveQuiz(quiz);
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setTimeLeft(quiz.timeLimitSec);
    setFinished(false);
    setEarnedXp(0);
  };

  const generateAiQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    const topic = aiTopic.trim() || 'TypeScript';
    const customQuiz: QuizSet = {
      id: `ai-${Date.now()}`,
      title: `AI Practice: ${topic}`,
      topic,
      difficulty: 'Intermediate',
      timeLimitSec: 90,
      xpReward: 140,
      questions: [
        {
          id: 'ai-1',
          question: `In ${topic}, what is the primary benefit of modularizing core logic into small, pure units?`,
          options: [
            'Predictable testing and easier debugging',
            'Increased bundle size',
            'Slower runtime execution',
            'Tight coupling between modules',
          ],
          correctIndex: 0,
          explanation: `Modular pure units in ${topic} isolate side effects, making tests deterministic and maintenance clean.`,
        },
        {
          id: 'ai-2',
          question: `When optimizing performance in ${topic}, which step should always come first?`,
          options: [
            'Rewriting everything in assembly',
            'Profiling & measuring actual bottlenecks',
            'Removing all abstractions',
            'Disabling type checks',
          ],
          correctIndex: 1,
          explanation: 'Always measure with a profiler before optimizing so effort targets real bottlenecks.',
        },
        {
          id: 'ai-3',
          question: `Which habit best accelerates long-term mastery of ${topic}?`,
          options: [
            'Reading syntax once without coding',
            'Active recall + building small projects',
            'Memorizing documentation verbatim',
            'Avoiding error messages',
          ],
          correctIndex: 1,
          explanation: 'Combining active recall quizzes with hands-on projects builds durable mental models.',
        },
      ],
    };
    setAiTopic('');
    startQuiz(customQuiz);
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOpt !== null || !activeQuiz) return;
    setSelectedOpt(idx);
    if (idx === activeQuiz.questions[qIndex].correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const finishQuiz = async (finalScore: number) => {
    if (!activeQuiz || finished) return;
    setFinished(true);
    const xp = await onSubmitQuiz({
      quizTitle: activeQuiz.title,
      topic: activeQuiz.topic,
      score: finalScore,
      total: activeQuiz.questions.length,
      difficulty: activeQuiz.difficulty,
    });
    setEarnedXp(xp);
  };

  const nextQuestion = () => {
    if (!activeQuiz) return;
    if (qIndex + 1 < activeQuiz.questions.length) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    } else {
      finishQuiz(score);
    }
  };

  const filteredQuizzes =
    difficultyFilter === 'All'
      ? QUIZ_SETS
      : QUIZ_SETS.filter((q) => q.difficulty === difficultyFilter);

  if (activeQuiz) {
    const currentQ = activeQuiz.questions[qIndex];
    return (
      <div className="max-w-3xl mx-auto glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="text-xs font-semibold text-[#56D9EE] uppercase tracking-wider">
              {activeQuiz.topic} · {activeQuiz.difficulty}
            </span>
            <h2 className="font-display text-xl font-bold text-[#F4F6FF]">{activeQuiz.title}</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-[#F17BC4]/40 bg-[#F17BC4]/10 px-3 py-1.5 font-mono text-sm font-bold text-[#F17BC4]">
              <Timer className="h-4 w-4" />
              {timeLeft}s
            </div>
            <button
              type="button"
              onClick={() => setActiveQuiz(null)}
              className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-[#F4F6FF]/70 hover:text-[#F4F6FF]"
            >
              Exit
            </button>
          </div>
        </div>

        {finished ? (
          <div className="text-center py-8 space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9B7BFF]/30 to-[#56D9EE]/30 border border-[#56D9EE]/40">
              <Trophy className="h-8 w-8 text-[#56D9EE]" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#F4F6FF]">Quiz Complete!</h3>
            <p className="text-sm text-[#F4F6FF]/75">
              You scored{' '}
              <span className="font-bold text-[#56D9EE]">
                {score} / {activeQuiz.questions.length}
              </span>{' '}
              and earned <span className="font-bold text-[#9B7BFF]">+{earnedXp} XP</span>.
            </p>
            <button
              type="button"
              onClick={() => setActiveQuiz(null)}
              className="neon-btn rounded-xl px-6 py-2.5 text-sm font-semibold text-[#080B16]"
            >
              Back to QuizVerse
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-[#F4F6FF]/60">
              <span>
                Question {qIndex + 1} of {activeQuiz.questions.length}
              </span>
              <span>Score: {score}</span>
            </div>

            <h3 className="font-display text-lg font-semibold text-[#F4F6FF]">
              {currentQ.question}
            </h3>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOpt === idx;
                const isCorrect = idx === currentQ.correctIndex;
                let style = 'border-white/10 bg-white/[0.03] hover:border-[#9B7BFF]/50';
                if (selectedOpt !== null) {
                  if (isCorrect) style = 'border-[#56D9EE] bg-[#56D9EE]/15 text-[#56D9EE]';
                  else if (isSelected) style = 'border-[#F17BC4] bg-[#F17BC4]/15 text-[#F17BC4]';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left rounded-xl border p-4 text-sm transition flex items-center justify-between ${style}`}
                  >
                    <span>{opt}</span>
                    {selectedOpt !== null && isCorrect && <CheckCircle2 className="h-4 w-4 text-[#56D9EE]" />}
                    {selectedOpt !== null && isSelected && !isCorrect && (
                      <XCircle className="h-4 w-4 text-[#F17BC4]" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOpt !== null && (
              <div className="rounded-xl border border-[#9B7BFF]/30 bg-[#9B7BFF]/10 p-4 text-xs text-[#F4F6FF]/85">
                <strong className="text-[#56D9EE]">Explanation:</strong> {currentQ.explanation}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={selectedOpt === null}
                onClick={nextQuestion}
                className="neon-btn rounded-xl px-5 py-2.5 text-xs font-semibold text-[#080B16] disabled:opacity-40"
              >
                {qIndex + 1 === activeQuiz.questions.length ? 'Finish & Claim XP' : 'Next Question'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* AI Quiz Generator */}
      <form
        onSubmit={generateAiQuiz}
        className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 border-[#9B7BFF]/30"
      >
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F4F6FF]">
          <Wand2 className="h-5 w-5 text-[#56D9EE]" />
          <span>AI Quiz Generator</span>
        </div>
        <input
          type="text"
          value={aiTopic}
          onChange={(e) => setAiTopic(e.target.value)}
          placeholder="Enter any topic (e.g., Docker, GraphQL, Neural Nets)..."
          className="flex-1 rounded-xl border border-white/10 bg-[#080B16]/80 px-4 py-2 text-sm text-[#F4F6FF] placeholder:text-[#F4F6FF]/40 focus:border-[#56D9EE] focus:outline-none"
        />
        <button
          type="submit"
          className="neon-btn rounded-xl px-5 py-2 text-xs font-semibold text-[#080B16] flex items-center justify-center gap-1.5"
        >
          <Sparkles className="h-3.5 w-3.5" /> Generate Quiz
        </button>
      </form>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {[
            { id: 'quizzes', label: 'Topic Quizzes', icon: BrainCircuit },
            { id: 'history', label: 'Quiz History', icon: History },
            { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] text-[#080B16]'
                  : 'border border-white/10 bg-white/[0.03] text-[#F4F6FF]/75 hover:text-[#F4F6FF]'
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'quizzes' && (
          <div className="flex gap-2">
            {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficultyFilter(lvl)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  difficultyFilter === lvl
                    ? 'bg-[#9B7BFF]/25 text-[#56D9EE] border border-[#56D9EE]/40'
                    : 'text-[#F4F6FF]/60 hover:text-[#F4F6FF]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'quizzes' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {filteredQuizzes.map((quiz) => (
            <div key={quiz.id} className="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="rounded-md bg-[#9B7BFF]/20 px-2.5 py-0.5 text-[#9B7BFF] font-semibold">
                    {quiz.topic}
                  </span>
                  <span className="text-[#56D9EE] font-mono">+{quiz.xpReward} XP</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#F4F6FF]">{quiz.title}</h3>
                <p className="mt-2 text-xs text-[#F4F6FF]/60">
                  {quiz.questions.length} questions · {quiz.timeLimitSec}s timer · {quiz.difficulty}
                </p>
              </div>
              <button
                type="button"
                onClick={() => startQuiz(quiz)}
                className="mt-5 neon-btn w-full rounded-xl py-2.5 text-xs font-semibold text-[#080B16]"
              >
                Start Timed Quiz
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'history' && (
        <div className="glass-card rounded-2xl p-6 space-y-3">
          {user.quizHistory.length === 0 ? (
            <p className="text-sm text-[#F4F6FF]/60">No quizzes completed yet.</p>
          ) : (
            user.quizHistory.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4"
              >
                <div>
                  <p className="text-sm font-bold text-[#F4F6FF]">{item.quizTitle}</p>
                  <p className="text-xs text-[#F4F6FF]/55">
                    {item.topic} · {item.difficulty} · {item.date}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-[#56D9EE]">
                    {item.score}/{item.total}
                  </span>
                  <span className="rounded-lg bg-[#9B7BFF]/20 px-2.5 py-1 text-xs font-mono text-[#9B7BFF]">
                    +{item.xpEarned} XP
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'leaderboard' && (
        <div className="glass-card rounded-2xl p-6 space-y-3">
          {WEEKLY_LEADERBOARD.map((row) => (
            <div
              key={row.rank}
              className={`flex items-center justify-between rounded-xl p-4 border ${
                row.isCurrentUser ? 'border-[#56D9EE]/50 bg-[#56D9EE]/10' : 'border-white/5 bg-white/[0.02]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-[#F17BC4]">#{row.rank}</span>
                <div>
                  <p className="text-sm font-semibold text-[#F4F6FF]">
                    {row.isCurrentUser ? user.name : row.name}
                  </p>
                  <p className="text-xs text-[#F4F6FF]/55">{row.badge}</p>
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-[#56D9EE]">
                {(row.isCurrentUser ? user.xp : row.xp).toLocaleString()} XP
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
