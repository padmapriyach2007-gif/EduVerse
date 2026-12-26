import React, { useState } from 'react';
import {
  Handshake,
  Star,
  Send,
  ShieldAlert,
  Ban,
  Coins,
  Plus,
  X,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { SkillPeer, SkillRequest, UserProfile } from '../types';
import { SKILL_PEERS } from '../data/eduverseData';

interface SkillExchangeViewProps {
  user: UserProfile;
  skillRequests: SkillRequest[];
  onUpdateSkills: (teach: string[], learn: string[]) => Promise<void>;
  onSendRequest: (payload: {
    toPeerId: string;
    toPeerName: string;
    teachSkill: string;
    learnSkill: string;
    message: string;
  }) => Promise<void>;
  onUpdateRequest: (
    id: string,
    payload: { status?: 'accepted' | 'completed'; rating?: number; review?: string }
  ) => Promise<void>;
  onBlockPeer: (targetId: string, targetName: string, reason?: string) => Promise<void>;
}

export const SkillExchangeView: React.FC<SkillExchangeViewProps> = ({
  user,
  skillRequests,
  onUpdateSkills,
  onSendRequest,
  onUpdateRequest,
  onBlockPeer,
}) => {
  const [newTeach, setNewTeach] = useState('');
  const [newLearn, setNewLearn] = useState('');
  const [selectedPeer, setSelectedPeer] = useState<SkillPeer | null>(null);
  const [reqMessage, setReqMessage] = useState('');
  const [reportPeer, setReportPeer] = useState<SkillPeer | null>(null);
  const [reportReason, setReportReason] = useState('Spam or inappropriate behavior');
  const [ratingTarget, setRatingTarget] = useState<string | null>(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const addSkill = async (type: 'teach' | 'learn') => {
    const val = (type === 'teach' ? newTeach : newLearn).trim();
    if (!val) return;
    if (type === 'teach') {
      if (!user.teachSkills.includes(val)) {
        await onUpdateSkills([...user.teachSkills, val], user.learnSkills);
      }
      setNewTeach('');
    } else {
      if (!user.learnSkills.includes(val)) {
        await onUpdateSkills(user.teachSkills, [...user.learnSkills, val]);
      }
      setNewLearn('');
    }
  };

  const removeSkill = async (type: 'teach' | 'learn', skill: string) => {
    if (type === 'teach') {
      await onUpdateSkills(
        user.teachSkills.filter((s) => s !== skill),
        user.learnSkills
      );
    } else {
      await onUpdateSkills(
        user.teachSkills,
        user.learnSkills.filter((s) => s !== skill)
      );
    }
  };

  const visiblePeers = SKILL_PEERS.filter((p) => !user.blockedUsers.includes(p.id));

  const getMatchScore = (peer: SkillPeer) => {
    const theyTeachWhatIWant = peer.teachSkills.filter((s) =>
      user.learnSkills.some((l) => l.toLowerCase() === s.toLowerCase())
    );
    const theyWantWhatITeach = peer.learnSkills.filter((s) =>
      user.teachSkills.some((t) => t.toLowerCase() === s.toLowerCase())
    );
    return {
      isComplementary: theyTeachWhatIWant.length > 0 && theyWantWhatITeach.length > 0,
      theyTeachWhatIWant,
      theyWantWhatITeach,
    };
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPeer) return;
    const match = getMatchScore(selectedPeer);
    await onSendRequest({
      toPeerId: selectedPeer.id,
      toPeerName: selectedPeer.name,
      teachSkill: match.theyWantWhatITeach[0] || user.teachSkills[0] || 'Coding',
      learnSkill: match.theyTeachWhatIWant[0] || selectedPeer.teachSkills[0],
      message:
        reqMessage.trim() ||
        `Hi ${selectedPeer.name}, let's swap skills in a 1-on-1 Eduverse session!`,
    });
    setSelectedPeer(null);
    setReqMessage('');
  };

  return (
    <div className="space-y-6">
      {/* My Skill Profile + Skill Coins */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 glass-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F4F6FF] flex items-center gap-2">
              <Handshake className="h-5 w-5 text-[#56D9EE]" />
              Your Skill Exchange Profile
            </h2>
            <div className="flex items-center gap-2 rounded-xl border border-[#F17BC4]/35 bg-[#F17BC4]/10 px-3 py-1.5 text-xs font-semibold text-[#F17BC4]">
              <Coins className="h-4 w-4" />
              {user.skillCoins} Skill Coins
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Skills I Can Teach */}
            <div className="rounded-2xl border border-white/10 bg-[#080B16]/60 p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#56D9EE]">
                Skills I Can Teach
              </p>
              <div className="flex flex-wrap gap-2">
                {user.teachSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#56D9EE]/15 px-2.5 py-1 text-xs font-medium text-[#56D9EE]"
                  >
                    {skill}
                    <button type="button" onClick={() => removeSkill('teach', skill)}>
                      <X className="h-3 w-3 hover:text-white" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTeach}
                  onChange={(e) => setNewTeach(e.target.value)}
                  placeholder="Add skill (e.g. Python)"
                  className="flex-1 rounded-lg border border-white/10 bg-[#080B16] px-3 py-1.5 text-xs text-[#F4F6FF] focus:border-[#56D9EE] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => addSkill('teach')}
                  className="rounded-lg bg-[#56D9EE]/20 px-2.5 py-1.5 text-[#56D9EE] hover:bg-[#56D9EE]/30"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Skills I Want to Learn */}
            <div className="rounded-2xl border border-white/10 bg-[#080B16]/60 p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9B7BFF]">
                Skills I Want to Learn
              </p>
              <div className="flex flex-wrap gap-2">
                {user.learnSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#9B7BFF]/20 px-2.5 py-1 text-xs font-medium text-[#9B7BFF]"
                  >
                    {skill}
                    <button type="button" onClick={() => removeSkill('learn', skill)}>
                      <X className="h-3 w-3 hover:text-white" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newLearn}
                  onChange={(e) => setNewLearn(e.target.value)}
                  placeholder="Add skill (e.g. UI/UX)"
                  className="flex-1 rounded-lg border border-white/10 bg-[#080B16] px-3 py-1.5 text-xs text-[#F4F6FF] focus:border-[#9B7BFF] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => addSkill('learn')}
                  className="rounded-lg bg-[#9B7BFF]/20 px-2.5 py-1.5 text-[#9B7BFF] hover:bg-[#9B7BFF]/30"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Active Requests & 1-on-1 Sessions */}
        <div className="lg:col-span-4 glass-card rounded-3xl p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-[#F4F6FF]">
            Learning Requests & Sessions
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {skillRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-white/10 bg-[#080B16]/70 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#F4F6FF]">
                    {req.fromUserId === user.id ? `To ${req.toPeerName}` : `From ${req.fromUserName}`}
                  </span>
                  <span className="rounded-full bg-[#9B7BFF]/20 px-2 py-0.5 text-[10px] uppercase text-[#56D9EE]">
                    {req.status}
                  </span>
                </div>
                <p className="text-[11px] text-[#F4F6FF]/70">
                  Swap: <span className="text-[#56D9EE]">{req.teachSkill}</span> ↔{' '}
                  <span className="text-[#9B7BFF]">{req.learnSkill}</span>
                </p>
                <p className="text-xs text-[#F4F6FF]/60">{req.message}</p>

                <div className="flex gap-2 pt-1">
                  {req.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => onUpdateRequest(req.id, { status: 'accepted' })}
                      className="rounded-lg bg-[#56D9EE]/20 px-3 py-1 text-[11px] font-semibold text-[#56D9EE] hover:bg-[#56D9EE]/30"
                    >
                      Accept Session
                    </button>
                  )}
                  {req.status === 'accepted' && (
                    <button
                      type="button"
                      onClick={() => setRatingTarget(req.id)}
                      className="neon-btn rounded-lg px-3 py-1 text-[11px] font-semibold text-[#080B16]"
                    >
                      Complete & Rate (+35 Coins)
                    </button>
                  )}
                  {req.status === 'completed' && req.rating && (
                    <span className="text-[11px] text-[#F17BC4] flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Rated {req.rating}/5
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Matched Peers */}
      <div>
        <h2 className="font-display text-xl font-bold text-[#F4F6FF] mb-4">
          Complementary Peer Matches
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visiblePeers.map((peer) => {
            const match = getMatchScore(peer);
            return (
              <div
                key={peer.id}
                className={`glass-card glass-card-hover rounded-2xl p-6 space-y-4 ${
                  match.isComplementary ? 'border-[#56D9EE]/45' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${peer.avatarGradient} flex items-center justify-center font-display font-bold text-[#080B16]`}
                    >
                      {peer.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-bold text-[#F4F6FF]">
                          {peer.name}
                        </h3>
                        {peer.online && (
                          <span className="h-2 w-2 rounded-full bg-[#56D9EE] shadow-[0_0_8px_#56D9EE]" />
                        )}
                      </div>
                      <p className="text-xs text-[#F4F6FF]/60">{peer.title}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-semibold text-[#F17BC4]">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {peer.rating} ({peer.sessionsCompleted})
                  </div>
                </div>

                {match.isComplementary && (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#56D9EE]/15 px-3 py-1 text-[11px] font-semibold text-[#56D9EE]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Perfect Skill Swap Match
                  </div>
                )}

                <p className="text-xs text-[#F4F6FF]/75 leading-relaxed">{peer.bio}</p>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[11px] text-[#F4F6FF]/50 block mb-1">Teaches</span>
                    <div className="flex flex-wrap gap-1.5">
                      {peer.teachSkills.map((s) => (
                        <span key={s} className="rounded-md bg-[#56D9EE]/15 px-2 py-0.5 text-[#56D9EE]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#F4F6FF]/50 block mb-1">Wants to learn</span>
                    <div className="flex flex-wrap gap-1.5">
                      {peer.learnSkills.map((s) => (
                        <span key={s} className="rounded-md bg-[#9B7BFF]/20 px-2 py-0.5 text-[#9B7BFF]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setReportPeer(peer)}
                    className="flex items-center gap-1.5 text-xs text-[#F4F6FF]/45 hover:text-[#F17BC4] transition"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" /> Report / Block
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPeer(peer)}
                    className="neon-btn rounded-xl px-4 py-2 text-xs font-semibold text-[#080B16] flex items-center gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" /> Request 1-on-1 Swap
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Send Request Modal */}
      {selectedPeer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <form onSubmit={handleSend} className="glass-card w-full max-w-md rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#F4F6FF]">
              Request Skill Swap with {selectedPeer.name}
            </h3>
            <textarea
              rows={3}
              value={reqMessage}
              onChange={(e) => setReqMessage(e.target.value)}
              placeholder="Introduce yourself and propose a time for your 1-on-1 session..."
              className="w-full rounded-xl border border-white/10 bg-[#080B16]/80 p-3 text-sm text-[#F4F6FF] focus:border-[#56D9EE] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedPeer(null)}
                className="rounded-xl px-4 py-2 text-xs text-[#F4F6FF]/70"
              >
                Cancel
              </button>
              <button type="submit" className="neon-btn rounded-xl px-4 py-2 text-xs font-semibold text-[#080B16]">
                Send Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Moderation Report & Block Modal */}
      {reportPeer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#F17BC4] flex items-center gap-2">
              <Ban className="h-5 w-5" /> Report & Block {reportPeer.name}
            </h3>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#080B16] p-2.5 text-sm text-[#F4F6FF]"
            >
              <option>Spam or inappropriate behavior</option>
              <option>No-show for scheduled session</option>
              <option>Harassment or offensive language</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportPeer(null)}
                className="rounded-xl px-4 py-2 text-xs text-[#F4F6FF]/70"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onBlockPeer(reportPeer.id, reportPeer.name, reportReason);
                  setReportPeer(null);
                }}
                className="rounded-xl bg-[#F17BC4] px-4 py-2 text-xs font-semibold text-[#080B16]"
              >
                Submit Report & Block
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rate Session Modal */}
      {ratingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#F4F6FF]">Rate Your Session</h3>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRatingVal(n)}
                  className={`rounded-xl px-3 py-2 text-sm font-bold border ${
                    ratingVal >= n ? 'border-[#F17BC4] bg-[#F17BC4]/20 text-[#F17BC4]' : 'border-white/10 text-[#F4F6FF]/50'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
            <input
              type="text"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Write a quick peer review..."
              className="w-full rounded-xl border border-white/10 bg-[#080B16] px-3 py-2 text-sm text-[#F4F6FF]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="rounded-xl px-4 py-2 text-xs text-[#F4F6FF]/70"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onUpdateRequest(ratingTarget, {
                    status: 'completed',
                    rating: ratingVal,
                    review: reviewText || 'Great 1-on-1 session!',
                  });
                  setRatingTarget(null);
                  setReviewText('');
                }}
                className="neon-btn rounded-xl px-4 py-2 text-xs font-semibold text-[#080B16]"
              >
                Submit & Claim +35 Coins
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
