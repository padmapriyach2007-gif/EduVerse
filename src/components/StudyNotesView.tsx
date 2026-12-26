import React, { useState } from 'react';
import {
  Search,
  Bookmark,
  Download,
  Copy,
  Check,
  FileText,
  Sparkles,
} from 'lucide-react';
import { StudyNote, UserProfile } from '../types';
import { STUDY_NOTES } from '../data/eduverseData';

interface StudyNotesViewProps {
  user: UserProfile;
  onToggleBookmark: (noteId: string) => Promise<void>;
}

const TOPICS = ['All', 'Bookmarked', 'DSA', 'React', 'Python', 'System Design', 'AI/ML'] as const;

export const StudyNotesView: React.FC<StudyNotesViewProps> = ({ user, onToggleBookmark }) => {
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [activeNote, setActiveNote] = useState<StudyNote>(STUDY_NOTES[0]);
  const [copied, setCopied] = useState(false);

  const filtered = STUDY_NOTES.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.summary.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (topicFilter === 'All') return true;
    if (topicFilter === 'Bookmarked') return user.bookmarkedNotes.includes(note.id);
    return note.topic === topicFilter;
  });

  const isBookmarked = user.bookmarkedNotes.includes(activeNote.id);

  const copyCode = () => {
    navigator.clipboard.writeText(activeNote.codeExample);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadMarkdown = (note: StudyNote) => {
    const md = `# ${note.title}\nTopic: ${note.topic} | Difficulty: ${note.difficulty}\n\n## Summary\n${note.summary}\n\n## Key Concepts\n${note.keyConcepts
      .map((c) => `- ${c}`)
      .join('\n')}\n\n## Deep Dive\n${note.content}\n\n## Code Example (${note.codeLanguage})\n\`\`\`${note.codeLanguage}\n${note.codeExample}\n\`\`\`\n`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPrintablePdf = (note: StudyNote) => {
    const win = window.open('', '_blank', 'width=820,height=700');
    if (!win) return;
    win.document.write(`
      <html>
        <head><title>${note.title} — Eduverse Notes</title>
        <style>
          body { font-family: system-ui, sans-serif; padding: 32px; color: #111827; line-height: 1.6; }
          h1 { color: #4f46e5; }
          pre { background: #0f172a; color: #e2e8f0; padding: 16px; border-radius: 8px; overflow-x: auto; }
        </style></head>
        <body>
          <h1>${note.title}</h1>
          <p><strong>Topic:</strong> ${note.topic} &bull; <strong>Difficulty:</strong> ${note.difficulty}</p>
          <p>${note.summary}</p>
          <h3>Important Concepts</h3>
          <ul>${note.keyConcepts.map((c) => `<li>${c}</li>`).join('')}</ul>
          <h3>Notes</h3>
          <p>${note.content}</p>
          <h3>Code Example</h3>
          <pre><code>${note.codeExample.replace(/</g, '&lt;')}</code></pre>
          <script>window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="glass-card rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9B7BFF]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search study notes, algorithms, concepts..."
            className="w-full rounded-xl border border-white/10 bg-[#080B16]/80 pl-10 pr-4 py-2 text-sm text-[#F4F6FF] placeholder:text-[#F4F6FF]/40 focus:border-[#56D9EE] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setTopicFilter(topic)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                topicFilter === topic
                  ? 'bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] text-[#080B16]'
                  : 'border border-white/10 bg-white/[0.03] text-[#F4F6FF]/70 hover:text-[#F4F6FF]'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Column GeeksforGeeks-Style Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Note List */}
        <div className="lg:col-span-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="glass-card rounded-2xl p-6 text-center text-sm text-[#F4F6FF]/60">
              No study notes match your filter.
            </div>
          ) : (
            filtered.map((note) => {
              const saved = user.bookmarkedNotes.includes(note.id);
              const selected = activeNote.id === note.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setActiveNote(note)}
                  className={`w-full text-left glass-card rounded-2xl p-4 transition border ${
                    selected
                      ? 'border-[#56D9EE]/60 bg-[#56D9EE]/10'
                      : 'border-white/10 hover:border-[#9B7BFF]/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="rounded-md bg-[#9B7BFF]/20 px-2 py-0.5 text-[#9B7BFF] font-semibold">
                      {note.topic}
                    </span>
                    <div className="flex items-center gap-2 text-[#F4F6FF]/55">
                      <span>{note.readTime}</span>
                      {saved && <Bookmark className="h-3.5 w-3.5 text-[#F17BC4] fill-current" />}
                    </div>
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#F4F6FF]">{note.title}</h3>
                  <p className="mt-1 text-xs text-[#F4F6FF]/60 line-clamp-2">{note.summary}</p>
                </button>
              );
            })
          )}
        </div>

        {/* Note Detail Reader */}
        <div className="lg:col-span-8 glass-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs mb-2">
                <span className="rounded-md bg-[#56D9EE]/15 px-2.5 py-0.5 font-semibold text-[#56D9EE]">
                  {activeNote.topic}
                </span>
                <span className="text-[#F4F6FF]/60">{activeNote.difficulty}</span>
                <span className="text-[#F4F6FF]/60">· {activeNote.readTime}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#F4F6FF]">{activeNote.title}</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onToggleBookmark(activeNote.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold border flex items-center gap-1.5 transition ${
                  isBookmarked
                    ? 'border-[#F17BC4]/50 bg-[#F17BC4]/15 text-[#F17BC4]'
                    : 'border-white/10 bg-white/[0.03] text-[#F4F6FF]/80 hover:border-[#F17BC4]/40'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                {isBookmarked ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => downloadMarkdown(activeNote)}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-[#F4F6FF]/80 hover:border-[#56D9EE]/40 flex items-center gap-1.5 transition"
              >
                <Download className="h-3.5 w-3.5 text-[#56D9EE]" />
                Notes (.md)
              </button>
              <button
                type="button"
                onClick={() => downloadPrintablePdf(activeNote)}
                className="neon-btn rounded-xl px-3.5 py-2 text-xs font-semibold text-[#080B16] flex items-center gap-1.5"
              >
                <FileText className="h-3.5 w-3.5" />
                Export PDF
              </button>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#F4F6FF]/80">{activeNote.summary}</p>

          <div className="rounded-2xl border border-[#9B7BFF]/25 bg-[#9B7BFF]/10 p-5">
            <h3 className="font-display text-sm font-bold text-[#F4F6FF] flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-[#56D9EE]" />
              Important Concepts
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeNote.keyConcepts.map((concept) => (
                <li key={concept} className="flex items-start gap-2 text-xs text-[#F4F6FF]/85">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#56D9EE]" />
                  <span>{concept}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-[#F4F6FF] mb-2">Core Explanation</h3>
            <p className="text-sm leading-relaxed text-[#F4F6FF]/75">{activeNote.content}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#080B16] overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs">
              <span className="font-mono text-[#56D9EE] uppercase">{activeNote.codeLanguage}</span>
              <button
                type="button"
                onClick={copyCode}
                className="flex items-center gap-1.5 text-[#F4F6FF]/70 hover:text-[#56D9EE] transition"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#56D9EE]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy code'}
              </button>
            </div>
            <pre className="p-4 text-xs sm:text-sm font-mono text-[#F4F6FF]/90 overflow-x-auto leading-relaxed">
              <code>{activeNote.codeExample}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
