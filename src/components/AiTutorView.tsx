import React, { useState } from 'react';
import { Bot, Send, Sparkles, BookOpen, Code2, HelpCircle } from 'lucide-react';
import { UserProfile } from '../types';
import { COURSES, STUDY_NOTES } from '../data/eduverseData';

interface AiTutorViewProps {
  user: UserProfile;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

function generateTutorReply(prompt: string, user: UserProfile): string {
  const lower = prompt.toLowerCase();

  if (lower.includes('summary') || lower.includes('summarize')) {
    const note = STUDY_NOTES[0];
    return `Here is a concise summary of **${note.title}**:\n\n• ${note.summary}\n• Key takeaways: ${note.keyConcepts.slice(0, 3).join('; ')}.\n\nWant me to generate a 3-question mini-quiz on this?`;
  }

  if (lower.includes('practice') || lower.includes('question') || lower.includes('quiz')) {
    return `Here are 2 targeted practice questions for your **${user.learnSkills[0] || 'Full-Stack'}** track:\n\n1. Why does a hash map reduce Two-Sum lookup from O(N²) to O(N)?\n2. In React, what happens to local component state when a list item uses an array index as its \`key\` and items are reordered?\n\nReply with your answers and I'll review them!`;
  }

  if (lower.includes('code') || lower.includes('explain') || lower.includes('async') || lower.includes('react')) {
    return `Think of **Async/Await & the Event Loop** like a restaurant kitchen:\n\n• Synchronous code is the chef chopping veggies right now.\n• \`await\` / Promises hand a slow task (like an API call) to a helper, letting the UI stay responsive.\n• Once ready, the callback enters the **Microtask Queue**, which runs immediately before the next paint.\n\nCheck out our course **"${COURSES[0].title}"** for a live walkthrough!`;
  }

  return `Great question, ${user.name}! Based on your current goals (**${user.learnSkills.join(', ')}**) and **${user.xp} XP**:\n\n1. **Simple Explanation**: Break "${prompt}" into inputs, state transitions, and expected outputs.\n2. **Course Material Match**: Review *"${STUDY_NOTES[1].title}"* in Study Notes.\n3. **Next Recommended Action**: Complete 1 timed quiz in QuizVerse to lock in this concept (+150 XP).`;
}

export const AiTutorView: React.FC<AiTutorViewProps> = ({ user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'assistant',
      text: `Hello ${user.name}! I'm **Nova**, your Eduverse AI Tutor. I can explain tough concepts simply, review code, summarize Study Notes, or generate practice questions tailored to your ${user.learnSkills.join(' & ')} goals.`,
    },
  ]);
  const [input, setInput] = useState('');

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: generateTutorReply(trimmed, user),
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-11rem)] min-h-[520px]">
      {/* Quick Prompts Sidebar */}
      <div className="lg:col-span-4 glass-card rounded-3xl p-5 flex flex-col justify-between space-y-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9B7BFF] to-[#56D9EE] text-[#080B16]">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#F4F6FF]">Nova AI Tutor</h2>
              <p className="text-xs text-[#56D9EE]">Course-aware · Personalized</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F4F6FF]/50">
              Quick Actions
            </p>
            {[
              { icon: HelpCircle, label: 'Explain Async/Await simply', prompt: 'Explain Async/Await in simple language' },
              { icon: BookOpen, label: 'Summarize Sliding Window notes', prompt: 'Summarize the Sliding Window study notes' },
              { icon: Code2, label: 'Create 2 practice questions', prompt: 'Create practice questions for my learning track' },
              { icon: Sparkles, label: 'Personalized learning path', prompt: 'Give me personalized learning suggestions' },
            ].map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => sendPrompt(q.prompt)}
                className="w-full text-left flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-[#F4F6FF]/85 hover:border-[#56D9EE]/50 hover:text-[#56D9EE] transition"
              >
                <q.icon className="h-4 w-4 shrink-0 text-[#9B7BFF]" />
                <span>{q.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#9B7BFF]/25 bg-[#9B7BFF]/10 p-4 text-xs text-[#F4F6FF]/75">
          <strong className="text-[#56D9EE]">Focus Track:</strong>{' '}
          {user.learnSkills.join(', ') || 'Full-Stack Engineering'}
        </div>
      </div>

      {/* Chat Area */}
      <div className="lg:col-span-8 glass-card rounded-3xl flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] text-[#080B16] font-medium'
                    : 'border border-white/10 bg-[#080B16]/80 text-[#F4F6FF]/90'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="border-t border-white/10 p-4 flex gap-3 bg-[#080B16]/60"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Nova anything about your courses, code, or concepts..."
            className="flex-1 rounded-xl border border-white/10 bg-[#080B16] px-4 py-2.5 text-sm text-[#F4F6FF] placeholder:text-[#F4F6FF]/40 focus:border-[#56D9EE] focus:outline-none"
          />
          <button
            type="submit"
            className="neon-btn rounded-xl px-5 py-2.5 text-xs font-semibold text-[#080B16] flex items-center gap-1.5"
          >
            <Send className="h-4 w-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
};
