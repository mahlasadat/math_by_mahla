import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  BookMarked,
  MessageSquare,
  Sparkles,
  Play,
} from 'lucide-react';
import {
  BRANCH_LABELS,
  GRADE_LABELS,
  Lesson,
  LessonComment,
  QuizAttempt,
  StudentProfile,
} from '../types/math';
import { AparatPlayer } from './AparatPlayer';
import { LessonQuiz } from './LessonQuiz';
import { FormulaSheet } from './FormulaSheet';
import { LessonComments } from './LessonComments';
import { toPersianDigits } from '../utils/aparat';

interface LessonPageProps {
  lesson: Lesson;
  allLessons: Lesson[];
  watchedIds: string[];
  bookmarkedIds: string[];
  quizAttempts: QuizAttempt[];
  comments: LessonComment[];
  currentUser: StudentProfile | null;
  onSelectLesson: (lessonId: string) => void;
  onBackToCourses: () => void;
  onToggleWatched: (lessonId: string) => void;
  onToggleBookmark: (lessonId: string) => void;
  onCompleteQuiz: (attempt: QuizAttempt) => void;
  onAddComment: (lessonId: string, authorName: string, content: string) => void;
  onAddTeacherReply: (commentId: string, replyContent: string) => void;
  onAskAiTutor: () => void;
}

export const LessonPage: React.FC<LessonPageProps> = ({
  lesson,
  allLessons,
  watchedIds,
  bookmarkedIds,
  quizAttempts,
  comments,
  currentUser,
  onSelectLesson,
  onBackToCourses,
  onToggleWatched,
  onToggleBookmark,
  onCompleteQuiz,
  onAddComment,
  onAddTeacherReply,
  onAskAiTutor,
}) => {
  const [activeTab, setActiveTab] = useState<'quiz' | 'formulas' | 'qa'>('quiz');

  const sameGradeLessons = useMemo(
    () =>
      allLessons
        .filter((l) => l.grade === lesson.grade)
        .sort((a, b) => a.order - b.order),
    [allLessons, lesson.grade]
  );

  const currentIdx = sameGradeLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? sameGradeLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < sameGradeLessons.length - 1
      ? sameGradeLessons[currentIdx + 1]
      : null;

  const isWatched = watchedIds.includes(lesson.id);
  const isBookmarked = bookmarkedIds.includes(lesson.id);

  const bestScore = useMemo(() => {
    const attemptsForLesson = quizAttempts.filter((a) => a.lessonId === lesson.id);
    if (attemptsForLesson.length === 0) return null;
    return Math.max(...attemptsForLesson.map((a) => a.scoreOutOf20));
  }, [quizAttempts, lesson.id]);

  const lessonCommentCount = comments.filter((c) => c.lessonId === lesson.id).length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Breadcrumb & Top Meta */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={onBackToCourses}
            className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>بازگشت به دوره‌ها</span>
          </button>
          <span aria-hidden="true">/</span>
          <span>{GRADE_LABELS[lesson.grade]}</span>
          <span aria-hidden="true">/</span>
          <span>{lesson.chapterTitle}</span>
        </div>

        <button
          type="button"
          onClick={onAskAiTutor}
          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 px-3.5 py-2 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-colors whitespace-nowrap"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>رفع اشکال این درس با دستیار هوشمند</span>
        </button>
      </div>

      {/* Main 12-Col Layout: Video + Controls on Right (8 cols), Syllabus Sidebar on Left (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Lesson Title & Metadata */}
          <div className="space-y-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {GRADE_LABELS[lesson.grade]} ·{' '}
              {lesson.branches.map((b) => BRANCH_LABELS[b]).join(' / ')} ·{' '}
              {toPersianDigits(lesson.durationMinutes)} دقیقه
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
              {lesson.title}
            </h1>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
              {lesson.summary}
            </p>
          </div>

          {/* Aparat Video Player */}
          <AparatPlayer aparatUrl={lesson.aparatUrl} title={lesson.title} />

          {/* Action Bar: Watch Toggle, Bookmark, Next/Prev */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleWatched(lesson.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isWatched
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
                }`}
              >
                {isWatched ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Circle className="h-4 w-4" />
                )}
                <span>{isWatched ? 'مشاهده شده (تکمیل شد)' : 'علامت‌گذاری به‌عنوان مشاهده شده'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(lesson.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isBookmarked
                    ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                <span>{isBookmarked ? 'نشان‌شده' : 'نشان کردن درس'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!prevLesson}
                onClick={() => prevLesson && onSelectLesson(prevLesson.id)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                <span>جلسه قبلی</span>
              </button>
              <button
                type="button"
                disabled={!nextLesson}
                onClick={() => nextLesson && onSelectLesson(nextLesson.id)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                <span>جلسه بعدی</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive Tabs Directly Under the Video: Quiz, Formulas, Q&A */}
          <div className="space-y-6 pt-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('quiz')}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'quiz'
                    ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>آزمونک ۵ سوالی این مبحث</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('formulas')}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'formulas'
                    ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <BookMarked className="h-4 w-4" />
                <span>فرمول‌نامه و جزوه PDF</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('qa')}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'qa'
                    ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <MessageSquare className="h-4 w-4" />
                <span>پرسش و پاسخ ({toPersianDigits(lessonCommentCount)})</span>
              </button>
            </div>

            {activeTab === 'quiz' && (
              <LessonQuiz
                lesson={lesson}
                previousBestScore={bestScore}
                onCompleteQuiz={onCompleteQuiz}
              />
            )}

            {activeTab === 'formulas' && <FormulaSheet lesson={lesson} />}

            {activeTab === 'qa' && (
              <LessonComments
                lessonId={lesson.id}
                comments={comments}
                currentUser={currentUser}
                onAddComment={onAddComment}
                onAddTeacherReply={onAddTeacherReply}
              />
            )}
          </div>
        </div>

        {/* Sidebar: Same Grade Syllabus */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 px-5 py-4">
              <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                فهرست جلسات {GRADE_LABELS[lesson.grade]}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {toPersianDigits(sameGradeLessons.length)} جلسه موجود
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {sameGradeLessons.map((item, idx) => {
                const isCurrent = item.id === lesson.id;
                const done = watchedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectLesson(item.id)}
                    className={`flex w-full items-start gap-3 px-5 py-3.5 text-right transition-colors ${
                      isCurrent
                        ? 'bg-sky-50/80 dark:bg-sky-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : isCurrent ? (
                        <Play className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-semibold leading-5 ${
                          isCurrent
                            ? 'text-sky-700 dark:text-sky-300'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {toPersianDigits(idx + 1)}. {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                        {item.chapterTitle} · {toPersianDigits(item.durationMinutes)} دقیقه
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
