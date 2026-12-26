import React, { useState } from 'react';
import { Heart, MessageSquare, Plus, Users } from 'lucide-react';
import { CommunityPost } from '../types';

interface CommunityViewProps {
  posts: CommunityPost[];
  onCreatePost: (title: string, content: string, tag: string) => Promise<void>;
  onLikePost: (id: string) => Promise<void>;
}

export const CommunityView: React.FC<CommunityViewProps> = ({ posts, onCreatePost, onLikePost }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('General');
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    await onCreatePost(title.trim(), content.trim(), tag);
    setTitle('');
    setContent('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F4F6FF] flex items-center gap-2">
            <Users className="h-5 w-5 text-[#56D9EE]" />
            Peer Discussions & Project Collaboration
          </h2>
          <p className="text-xs text-[#F4F6FF]/60">Share study insights, ask questions, or find hackathon teammates (+25 XP per post)</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="neon-btn rounded-xl px-4 py-2.5 text-xs font-semibold text-[#080B16] flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" /> New Discussion
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Discussion title..."
              className="sm:col-span-2 rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2 text-sm text-[#F4F6FF] focus:border-[#56D9EE] focus:outline-none"
            />
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#080B16] px-3.5 py-2 text-sm text-[#F4F6FF]"
            >
              <option>General</option>
              <option>UI/UX</option>
              <option>DSA</option>
              <option>Project Collab</option>
              <option>AI/ML</option>
            </select>
          </div>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts, code snippet, or collaboration pitch..."
            className="w-full rounded-xl border border-white/10 bg-[#080B16] p-3.5 text-sm text-[#F4F6FF] focus:border-[#56D9EE] focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs text-[#F4F6FF]/65">
              Cancel
            </button>
            <button type="submit" className="neon-btn rounded-xl px-5 py-2 text-xs font-semibold text-[#080B16]">
              Publish (+25 XP)
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="glass-card glass-card-hover rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#F4F6FF]">{post.authorName}</span>
                <span className="rounded-md bg-[#9B7BFF]/20 px-2 py-0.5 text-[#9B7BFF]">
                  {post.authorBadge}
                </span>
              </div>
              <span className="rounded-full border border-[#56D9EE]/30 bg-[#56D9EE]/10 px-2.5 py-0.5 text-[#56D9EE] font-medium">
                {post.tag}
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-[#F4F6FF]">{post.title}</h3>
            <p className="text-sm text-[#F4F6FF]/75 leading-relaxed">{post.content}</p>
            <div className="flex items-center gap-4 pt-2 border-t border-white/10 text-xs text-[#F4F6FF]/60">
              <button
                type="button"
                onClick={() => onLikePost(post.id)}
                className="flex items-center gap-1.5 hover:text-[#F17BC4] transition"
              >
                <Heart className="h-4 w-4 text-[#F17BC4]" /> {post.likes}
              </button>
              <span className="flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4 text-[#56D9EE]" /> {post.replies.length} replies
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
