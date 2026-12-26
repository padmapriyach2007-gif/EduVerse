import React, { useState } from 'react';
import {
  Play,
  CheckCircle2,
  Clock,
  Star,
  Sparkles,
  BookOpenCheck,
  History,
} from 'lucide-react';
import { Course, CourseLesson, UserProfile } from '../types';
import { COURSES } from '../data/eduverseData';

interface VideoLearningViewProps {
  user: UserProfile;
  onCompleteLesson: (lessonId: string, xp: number) => Promise<void>;
}

const CATEGORIES = ['All', 'Web Dev', 'DSA & Algorithms', 'UI/UX Design', 'AI & ML'] as const;

export const VideoLearningView: React.FC<VideoLearningViewProps> = ({ user, onCompleteLesson }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeCourse, setActiveCourse] = useState<Course>(COURSES[0]);
  const [activeLesson, setActiveLesson] = useState<CourseLesson>(COURSES[0].lessons[0]);
  const [watchHistory, setWatchHistory] = useState<string[]>([
    COURSES[0].lessons[0].id,
    COURSES[1].lessons[0].id,
  ]);
  const [completing, setCompleting] = useState(false);

  const filteredCourses =
    selectedCategory === 'All'
      ? COURSES
      : COURSES.filter((c) => c.category === selectedCategory);

  const selectLesson = (course: Course, lesson: CourseLesson) => {
    setActiveCourse(course);
    setActiveLesson(lesson);
    setWatchHistory((prev) => [lesson.id, ...prev.filter((id) => id !== lesson.id)].slice(0, 5));
  };

  const handleMarkComplete = async () => {
    if (user.completedLessons.includes(activeLesson.id)) return;
    setCompleting(true);
    try {
      await onCompleteLesson(activeLesson.id, activeLesson.xp);
    } finally {
      setCompleting(false);
    }
  };

  const isCompleted = user.completedLessons.includes(activeLesson.id);

  // Find next uncompleted lesson for Resume Learning
  const resumeTarget = (() => {
    for (const c of COURSES) {
      const next = c.lessons.find((l) => !user.completedLessons.includes(l.id));
      if (next) return { course: c, lesson: next };
    }
    return { course: COURSES[0], lesson: COURSES[0].lessons[0] };
  })();

  return (
    <div className="space-y-6">
      {/* Resume Learning Banner */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#56D9EE]/25">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#56D9EE]/15 text-[#56D9EE]">
            <History className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[#56D9EE] font-semibold">
              Resume Learning
            </p>
            <p className="text-sm font-bold text-[#F4F6FF]">
              {resumeTarget.course.title} — {resumeTarget.lesson.title}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => selectLesson(resumeTarget.course, resumeTarget.lesson)}
          className="neon-btn shrink-0 rounded-xl px-4 py-2 text-xs font-semibold text-[#080B16] flex items-center gap-2"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          Jump Back In
        </button>
      </div>

      {/* Active Video Player + Playlist */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 glass-card rounded-3xl p-4 sm:p-6 space-y-4">
          <div className="relative overflow-hidden rounded-2xl bg-[#080B16] border border-white/10 aspect-video">
            <video
              key={activeLesson.videoUrl}
              src={activeLesson.videoUrl}
              controls
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md bg-[#9B7BFF]/20 px-2.5 py-0.5 font-semibold text-[#9B7BFF]">
                  {activeCourse.category}
                </span>
                <span className="text-[#F4F6FF]/60 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#56D9EE]" /> {activeLesson.duration}
                </span>
                <span className="text-[#56D9EE] font-mono font-semibold">+{activeLesson.xp} XP</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-[#F4F6FF]">
                {activeLesson.title}
              </h2>
              <p className="mt-1 text-sm text-[#F4F6FF]/70">{activeLesson.summary}</p>
            </div>

            <button
              type="button"
              onClick={handleMarkComplete}
              disabled={isCompleted || completing}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center gap-2 transition ${
                isCompleted
                  ? 'border border-[#56D9EE]/40 bg-[#56D9EE]/15 text-[#56D9EE]'
                  : 'neon-btn text-[#080B16]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Completed' : completing ? 'Saving...' : 'Mark Lesson Complete'}
            </button>
          </div>
        </div>

        {/* Playlist & Watch History */}
        <div className="xl:col-span-4 space-y-4">
          <div className="glass-card rounded-3xl p-5">
            <h3 className="font-display text-base font-bold text-[#F4F6FF] flex items-center gap-2 mb-3">
              <BookOpenCheck className="h-4 w-4 text-[#9B7BFF]" />
              Course Playlist
            </h3>
            <div className="space-y-2">
              {activeCourse.lessons.map((lesson, idx) => {
                const done = user.completedLessons.includes(lesson.id);
                const current = activeLesson.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => selectLesson(activeCourse, lesson)}
                    className={`w-full text-left rounded-xl p-3 border transition flex items-start gap-3 ${
                      current
                        ? 'border-[#56D9EE]/50 bg-[#56D9EE]/10'
                        : 'border-white/5 bg-white/[0.02] hover:border-white/15'
                    }`}
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#080B16] text-xs font-mono text-[#9B7BFF]">
                      {done ? <CheckCircle2 className="h-4 w-4 text-[#56D9EE]" /> : idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#F4F6FF] line-clamp-2">
                        {lesson.title}
                      </p>
                      <p className="mt-1 text-[11px] text-[#F4F6FF]/55">
                        {lesson.duration} · +{lesson.xp} XP
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <h3 className="font-display text-sm font-bold text-[#F4F6FF] mb-2.5">Recent Watch History</h3>
            <div className="space-y-2">
              {watchHistory.map((hid) => {
                const found = COURSES.flatMap((c) =>
                  c.lessons.map((l) => ({ c, l }))
                ).find((x) => x.l.id === hid);
                if (!found) return null;
                return (
                  <button
                    key={hid}
                    type="button"
                    onClick={() => selectLesson(found.c, found.l)}
                    className="w-full text-left rounded-xl bg-white/[0.03] px-3 py-2 text-xs text-[#F4F6FF]/80 hover:text-[#56D9EE] transition truncate"
                  >
                    ▶ {found.l.title}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Course Catalog */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#F4F6FF]">Course Catalog</h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-[#9B7BFF] to-[#56D9EE] text-[#080B16]'
                    : 'border border-white/10 bg-white/[0.03] text-[#F4F6FF]/70 hover:text-[#F4F6FF]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {filteredCourses.map((course) => {
            const completedCount = course.lessons.filter((l) =>
              user.completedLessons.includes(l.id)
            ).length;
            return (
              <div
                key={course.id}
                onClick={() => selectLesson(course, course.lessons[0])}
                className="cursor-pointer glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col"
              >
                <div className={`h-28 bg-gradient-to-br ${course.thumbnailGradient} p-4 flex flex-col justify-between`}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="rounded-md bg-[#080B16]/75 px-2 py-0.5 text-[#56D9EE] font-semibold">
                      {course.category}
                    </span>
                    <span className="flex items-center gap-1 rounded-md bg-[#080B16]/75 px-2 py-0.5 text-[#F4F6FF]">
                      <Star className="h-3 w-3 text-[#F17BC4] fill-current" /> {course.rating}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-[#F4F6FF]/85">
                    {course.level} · {course.students} learners
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#F4F6FF]">
                      {course.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#F4F6FF]/60 line-clamp-2">
                      {course.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-[#F4F6FF]/60">{course.instructor}</span>
                    <span className="text-[#56D9EE] font-semibold flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {completedCount}/{course.lessons.length}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
