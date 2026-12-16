import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BRANCH_LABELS,
  GRADE_LABELS,
  GradeLevel,
  Lesson,
  StudyBranch,
} from '../types/math';
import { toPersianDigits } from '../utils/aparat';

interface CoursesPageProps {
  lessons: Lesson[];
  initialGrade?: GradeLevel;
  initialBranch?: StudyBranch;
  watchedIds: string[];
  bookmarkedIds: string[];
  onSelectLesson: (lessonId: string) => void;
  onToggleBookmark: (lessonId: string) => void;
}

const ALL_GRADES: GradeLevel[] = [7, 8, 9, 10, 11, 12];
const HIGH_SCHOOL_BRANCHES: StudyBranch[] = ['riazi', 'tajrobi', 'ensani'];

export const CoursesPage: React.FC<CoursesPageProps> = ({
  lessons,
  initialGrade,
  initialBranch,
  watchedIds,
  bookmarkedIds,
  onSelectLesson,
  onToggleBookmark,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel | 'all'>(initialGrade ?? 10);
  const [selectedBranch, setSelectedBranch] = useState<StudyBranch | 'all'>(
    initialBranch ?? 'all'
  );

  const isHighSchoolSelected =
    selectedGrade === 'all' || (typeof selectedGrade === 'number' && selectedGrade >= 10);

  const filteredLessons = useMemo(() => {
    return lessons
      .filter((lesson) => {
        if (selectedGrade !== 'all' && lesson.grade !== selectedGrade) return false;
        if (
          isHighSchoolSelected &&
          selectedBranch !== 'all' &&
          lesson.grade >= 10 &&
          !lesson.branches.includes(selectedBranch)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.grade - b.grade || a.order - b.order);
  }, [lessons, selectedGrade, selectedBranch, isHighSchoolSelected]);

  // Group lessons by grade + chapter
  const groupedChapters = useMemo(() => {
    const map = new Map<
      string,
      { grade: GradeLevel; chapterTitle: string; lessons: Lesson[] }
    >();
    for (const lesson of filteredLessons) {
      const key = `${lesson.grade}::${lesson.chapterTitle}`;
      const existing = map.get(key);
      if (existing) {
        existing.lessons.push(lesson);
      } else {
        map.set(key, {
          grade: lesson.grade,
          chapterTitle: lesson.chapterTitle,
          lessons: [lesson],
        });
      }
    }
    return Array.from(map.values());
  }, [filteredLessons]);

  const completedInView = filteredLessons.filter((l) => watchedIds.includes(l.id)).length;
  const progressPercent =
    filteredLessons.length > 0 ? Math.round((completedInView / filteredLessons.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
            ساختار آموزشی متوسطه اول و دوم
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            دوره‌ها و مباحث ریاضی هفتم تا دوازدهم
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            پایه و رشته تحصیلی خود را انتخاب کنید تا فصل‌ها، فیلم‌های آموزشی و آزمونک‌های همان پایه
            نمایش داده شوند.
          </p>
        </div>

        <div className="min-w-[200px] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            <span>پیشرفت بخش فعلی</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {toPersianDigits(progressPercent)}٪
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-sky-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Grade Segmented Control */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 ml-2">
            <SlidersHorizontal className="h-4 w-4" />
            <span>انتخاب پایه:</span>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1">
            <button
              type="button"
              onClick={() => setSelectedGrade('all')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedGrade === 'all'
                  ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              همه پایه‌ها
            </button>
            {ALL_GRADES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setSelectedGrade(g);
                  if (g < 10) setSelectedBranch('all');
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedGrade === g
                    ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {GRADE_LABELS[g]}
              </button>
            ))}
          </div>
        </div>

        {/* High School Branch Filter (Grades 10-12) */}
        {isHighSchoolSelected && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-2">
              تفکیک رشته متوسطه دوم:
            </span>
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1">
              <button
                type="button"
                onClick={() => setSelectedBranch('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedBranch === 'all'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                همه رشته‌ها
              </button>
              {HIGH_SCHOOL_BRANCHES.map((br) => (
                <button
                  key={br}
                  type="button"
                  onClick={() => setSelectedBranch(br)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedBranch === br
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {BRANCH_LABELS[br]}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Chapters & Lessons List */}
      {groupedChapters.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center space-y-2">
          <BookOpen className="h-10 w-10 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            هنوز مبحثی برای این فیلتر ثبت نشده است.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            استاد می‌تواند از طریق «پنل مدیریت» مباحث جدید برای این پایه و رشته اضافه کند.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedChapters.map((group) => (
            <section
              key={`${group.grade}-${group.chapterTitle}`}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 px-6 py-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-sky-600 dark:text-sky-400 font-medium">
                    {GRADE_LABELS[group.grade]} · {toPersianDigits(group.lessons.length)} جلسه آموزشی
                  </p>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {group.chapterTitle}
                  </h2>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {group.lessons.map((lesson, idx) => {
                  const isWatched = watchedIds.includes(lesson.id);
                  const isBookmarked = bookmarkedIds.includes(lesson.id);
                  const branchLabels = lesson.branches.map((b) => BRANCH_LABELS[b]).join('، ');

                  return (
                    <div
                      key={lesson.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:px-6 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                            جلسه {toPersianDigits(idx + 1)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{branchLabels}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3.5 w-3.5" />
                            {toPersianDigits(lesson.durationMinutes)} دقیقه
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>آزمونک {toPersianDigits(lesson.quiz.length)} سوالی</span>
                          {isWatched && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>مشاهده شده</span>
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                          {lesson.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-6">
                          {lesson.summary}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(lesson.id)}
                          aria-label={isBookmarked ? 'حذف از نشان‌شده‌ها' : 'نشان کردن مبحث'}
                          title={isBookmarked ? 'حذف از نشان‌شده‌ها' : 'نشان کردن مبحث'}
                          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                            isBookmarked
                              ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                              : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectLesson(lesson.id)}
                          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>شروع درس و آزمونک</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
