import React, { useMemo, useState } from 'react';
import { Award, Heart, Plus, Search, Users } from 'lucide-react';
import { CommunityPost } from '../types';

interface CommunityViewProps {
  posts: CommunityPost[];
  currentUserName?: string;
  onCreatePost: (title: string, content: string, tag: string) => Promise<void>;
  onLikePost: (id: string) => Promise<void>;
}

const DEFAULT_TAGS = ['All', 'General', 'UI/UX', 'DSA', 'Project Collab', 'AI/ML'];

function formatRelativeTime(iso?: string): string {
  if (!iso) return 'Earlier';
  const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  posts,
  currentUserName,
  onCreatePost,
  onLikePost,
}) => {
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('General');
  const [composerOpen, setComposerOpen] = useState(false);
  const [filterTab, setFilterTab] = useState<'Latest' | 'Popular' | 'My Posts'>('Latest');
  const [tagFilter, setTagFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [xpBanner, setXpBanner] = useState(false);

  const allTags = useMemo(() => {
    const set = new Set(DEFAULT_TAGS);
    posts.forEach((p) => p.tag && set.add(p.tag));
    return Array.from(set);
  }, [posts]);

  const topPostId = useMemo(() => {
    if (posts.length === 0) return null;
    const best = posts.reduce((a, b) => (b.likes > a.likes ? b : a), posts[0]);
    return best.likes > 0 ? best.id : null;
  }, [posts]);

  const filteredPosts = useMemo(() => {
    let list = [...posts];
    if (filterTab === 'My Posts' && currentUserName) {
      list = list.filter((p) => p.authorName === currentUserName);
    } else if (filterTab === 'Popular') {
      list.sort((a, b) => b.likes - a.likes);
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    if (tagFilter !== 'All') {
      list = list.filter((p) => p.tag === tagFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) => p.title.toLowerCase().includes(q) || p.authorName.toLowerCase().includes(q)
      );
    }
    return list;
  }, [posts, filterTab, tagFilter, search, currentUserName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onCreatePost(title.trim(), title.trim(), tag);
    setTitle('');
    setComposerOpen(false);
    setXpBanner(true);
    setTimeout(() => setXpBanner(false), 3000);
  };

  const handleToggleLike = async (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    await onLikePost(id);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F4F6FF] flex items-center gap-2">
            <Users className="h-5 w-5 text-[#56D9EE]" />
            Community Discussions
          </h2>
        </div>
        {xpBanner && (
          <span className="rounded-full border border-[#5EE6A8]/50 bg-[#5EE6A8]/15 px-3 py-1 text-xs font-bold text-[#5EE6A8]">
            +25 XP earned!
          </span>
        )}
      </div>

      {/* Collapsed "Start a discussion" bar */}
      {!composerOpen ? (
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="w-full rounded-2xl border border-[#3A4270] bg-[#171D33] px-4 py-3 text-left text-sm text-[#AAB2D0] hover:border-[#9B7BFF] hover:text-[#F4F6FF] transition flex items-center gap-2.5"
        >
          <Plus className="h-4 w-4 text-[#5AD8EC]" />
          <span>Start a discussion (+25 XP)...</span>
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-4 space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="comm-title" className="text-xs font-semibold text-[#AAB2D0]">
                Discussion Title
              </label>
              <span className="text-xs text-[#AAB2D0]">{title.length}/120</span>
            </div>
            <input
              id="comm-title"
              type="text"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Share a study tip, question, or project idea..."
              className="edu-input w-full px-3.5 text-sm"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <select
              aria-label="Tag"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="edu-input sm:w-44 px-3 text-sm"
            >
              {DEFAULT_TAGS.filter((t) => t !== 'All').map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 rounded-xl bg-gradient-to-r from-[#9B7BFF] to-[#5AD8EC] py-2.5 px-4 text-sm font-extrabold text-[#0B1020] disabled:opacity-45 disabled:cursor-not-allowed"
            >
              Publish (+25 XP)
            </button>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="rounded-xl border border-[#9B7BFF] px-4 py-2 text-xs font-semibold text-[#F4F6FF]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Filter tabs + search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5">
          {(['Latest', 'Popular', 'My Posts'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterTab(tab)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                filterTab === tab
                  ? 'bg-gradient-to-r from-[#9B7BFF] to-[#5AD8EC] text-[#0B1020]'
                  : 'border border-[#3A4270] bg-[#171D33] text-[#F4F6FF]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#AAB2D0]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search discussions..."
            className="w-full rounded-xl border border-[#3A4270] bg-[#171D33] pl-8 pr-3 py-1.5 text-xs text-[#F4F6FF] placeholder:text-[#AAB2D0]"
          />
        </div>
      </div>

      {/* Tag chips */}
      <div className="flex flex-wrap gap-1.5">
        {allTags.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTagFilter(t)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              tagFilter === t
                ? 'bg-gradient-to-r from-[#9B7BFF] to-[#5AD8EC] text-[#0B1020] font-bold'
                : 'border border-[#3A4270] bg-[#171D33] text-[#E2E8F0]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Compact Post Cards */}
      {filteredPosts.length === 0 ? (
        <div className="glass-card rounded-2xl p-6 text-center text-sm text-[#E2E8F0]">
          No posts yet. Start the first one.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredPosts.map((post) => {
            const initials = post.authorName
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase() || '')
              .join('');
            const isLiked = !!likedIds[post.id];
            const isTop = post.id === topPostId;
            return (
              <div
                key={post.id}
                className="glass-card rounded-xl px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-full bg-gradient-to-br from-[#9B7BFF] to-[#5AD8EC] text-[#0B1020] font-extrabold text-xs flex items-center justify-center shrink-0">
                    {initials || 'S'}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-[#F4F6FF] truncate">{post.title}</h3>
                      <span className="rounded-full bg-[#5AD8EC]/15 px-2 py-0.5 text-[11px] font-bold text-[#5AD8EC]">
                        {post.tag}
                      </span>
                      {isTop && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/45 bg-amber-400/15 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                          <Award className="h-3 w-3" /> Top this week
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#E2E8F0] mt-0.5">
                      <span className="font-semibold text-[#F4F6FF]">{post.authorName}</span> ·{' '}
                      <span className="text-[#AAB2D0]">{formatRelativeTime(post.createdAt)}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleLike(post.id)}
                  aria-pressed={isLiked}
                  className={`shrink-0 flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    isLiked
                      ? 'border-[#F17BC4] bg-[#F17BC4]/15 text-[#F4F6FF] scale-105'
                      : 'border-[#3A4270] bg-[#171D33] text-[#F4F6FF] hover:border-[#F17BC4]'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-[#F17BC4] text-[#F17BC4]' : 'text-[#F17BC4]'}`} />
                  <span>{post.likes}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
