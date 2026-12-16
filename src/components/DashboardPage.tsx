import React, { useMemo } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  LogOut,
  Play,
  Star,
  Trophy,
  UserPlus,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BADGE_DEFINITIONS } from '../data/curriculum';
import {
  BRANCH_LABELS,
  GRADE_LABELS,
  GradeLevel,
  Lesson,
  StudentProfile,
  UserProgressData,
} from '../types/math';
import { formatPersianDate, toPersianDigits } from '../utils/aparat';

interface DashboardPageProps {
  currentUser: StudentProfile | null;
  progress: UserProgressData;
  lessons: Lesson[];
  onOpenAuth: () => void;
  onLogout: () => void;
  onSelectLesson: (lessonId: string) => void;
}

const ALL_GRADES: GradeLevel[] = [7, 8, 9, 10, 11, 12];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  currentUser,
  progress,
  lessons,
  onOpenAuth,
  onLogout,
  onSelectLesson,
}) => {
  const gradeProgressData = useMemo(() => {
    return ALL_GRADES.map((g) => {
      const total = lessons.filter((l) => l.grade === g).length;
      const done = lessons.filter(
        (l) => l.grade === g && progress.watchedLessonIds.includes(l.id)
      ).length;
      const percent = total > 0 ? Math.round((done / total) * 100) : 0;
      return {
        grade: g,
        name: GRADE_LABELS[g].replace('پایه ', ''),
        percent,
        done,
        total,
      };
    });
  }, [lessons, progress.watchedLessonIds]);

  const quizChartData = useMemo(() => {
    return [...progress.quizAttempts]
      .reverse()
      .slice(-10)
      .map((a, idx) => ({
        index: toPersianDigits(idx + 1),
        title: a.lessonTitle,
        score: a.scoreOutOf20,
      }));
  }, [progress.quizAttempts]);

  const avgScore = useMemo(() => {
    if (progress.quizAttempts.length === 0) return 0;
    const sum = progress.quizAttempts.reduce((acc, a) => acc + a.scoreOutOf20, 0);
    return Number((sum / progress.quizAttempts.length).toFixed(2));
  }, [progress.quizAttempts]);

  const bookmarkedLessons = useMemo(
    () => lessons.filter((l) => progress.bookmarkedLessonIds.includes(l.id)),
    [lessons, progress.bookmarkedLessonIds]
  );

  const watchedHistoryLessons = useMemo(() => {
    return progress.watchHistory
      .map((entry) => ({
        lesson: lessons.find((l) => l.id === entry.lessonId),
        watchedAt: entry.watchedAt,
      }))
      .filter((x): x is { lesson: Lesson; watchedAt: string } => Boolean(x.lesson));
  }, [lessons, progress.watchHistory]);

  const rankTitle =
    progress.xp >= 500
      ? 'استاد ریاضی‌دان'
      : progress.xp >= 250
        ? 'پژوهشگر برتر'
        : progress.xp >= 100
          ? 'دانش‌آموز پرتلاش'
          : 'شروع‌کننده مسیر';

  const renderBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case 'trophy':
        return <Trophy className="h-5 w-5" />;
      case 'flame':
        return <Flame className="h-5 w-5" />;
      case 'compass':
        return <Compass className="h-5 w-5" />;
      case 'book':
        return <BookOpen className="h-5 w-5" />;
      case 'star':
        return <Star className="h-5 w-5" />;
      default:
        return <Award className="h-5 w-5" />;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* User Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
            داشبورد شخصی و کارنامه تحصیلی
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50">
            {currentUser ? `سلام، ${currentUser.fullName}` : 'حالت مهمان (پیشرفت محلی فعال است)'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {currentUser
              ? `${GRADE_LABELS[currentUser.grade]} · ${BRANCH_LABELS[currentUser.branch]} · رتبه علمی: ${rankTitle}`
              : `برای ثبت پروفایل و پایه تحصیلی خود می‌توانید رایگان ثبت‌نام کنید · رتبه فعلی: ${rankTitle}`}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <LogOut className="h-4 w-4" />
              <span>خروج از حساب</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              <UserPlus className="h-4 w-4" />
              <span>ورود / ثبت‌نام دانش‌آموز</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">امتیاز کل (گیمیفیکیشن)</p>
          <p className="mt-2 text-2xl font-extrabold text-sky-600 dark:text-sky-400 tabular-nums">
            {toPersianDigits(progress.xp)} XP
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            رتبه: {rankTitle}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">جلسات مشاهده‌شده</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
            {toPersianDigits(progress.watchedLessonIds.length)} از {toPersianDigits(lessons.length)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            پیشرفت کل دوره‌ها
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">میانگین نمرات آزمونک‌ها</p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {progress.quizAttempts.length > 0 ? `${toPersianDigits(avgScore)} از ۲۰` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            از مجموع {toPersianDigits(progress.quizAttempts.length)} آزمون ثبت‌شده
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">نشان‌های افتخار کسب‌شده</p>
          <p className="mt-2 text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
            {toPersianDigits(progress.unlockedBadgeIds.length)} از{' '}
            {toPersianDigits(BADGE_DEFINITIONS.length)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            مباحث نشان‌شده: {toPersianDigits(progress.bookmarkedLessonIds.length)}
          </p>
        </div>
      </div>

      {/* Charts Row: Grade Progress & Quiz Score Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progress by Grade */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              درصد پیشرفت در هر پایه (هفتم تا دوازدهم)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              بر اساس جلسات علامت‌گذاری‌شده به‌عنوان «مشاهده شده»
            </p>
          </div>
          <div className="h-60 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeProgressData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
                <Tooltip
                  formatter={(value: unknown) => [`${value}%`, 'پیشرفت']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="percent" fill="#0284c7" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quiz Score Trend */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              نمودار روند نمرات آزمونک‌ها (از ۲۰)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              روند رشد نمرات شما در ۱۰ آزمونک اخیر
            </p>
          </div>
          {quizChartData.length === 0 ? (
            <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              هنوز در هیچ آزمونکی شرکت نکرده‌اید. پس از ثبت اولین آزمونک، نمودار اینجا رسم می‌شود.
            </div>
          ) : (
            <div className="h-60 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={quizChartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="index" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[0, 20]} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(value: unknown) => [`${value} از ۲۰`, 'نمره']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #cbd5e1',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#059669"
                    fill="rgba(5, 150, 105, 0.16)"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Gamification Badges */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            نشان‌های افتخار و دستاوردها (گیمیفیکیشن)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            با مشاهده دروس، کسب نمره کامل در آزمونک‌ها و کار با آزمایشگاه ریاضی نشان‌های جدید باز
            کنید.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = progress.unlockedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                  unlocked
                    ? 'border-amber-300 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/25'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 opacity-65'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    unlocked
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {renderBadgeIcon(badge.iconName)}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {badge.title}
                    </span>
                    <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                      +{toPersianDigits(badge.xpReward)} XP
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-5">
                    {badge.description}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {unlocked ? 'کسب شده' : 'قفل (در انتظار تکمیل)'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Report Card Table */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            کارنامه آزمونک‌ها
          </h2>
        </div>
        {progress.quizAttempts.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            هنوز نمره‌ای ثبت نشده است. وارد یکی از دروس شوید و آزمونک ۵ سوالی آن را پاسخ دهید.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-semibold">عنوان مبحث</th>
                  <th className="px-4 py-3 font-semibold">پایه</th>
                  <th className="px-4 py-3 font-semibold">نمره از ۲۰</th>
                  <th className="px-4 py-3 font-semibold">درصد</th>
                  <th className="px-4 py-3 font-semibold">صحیح / غلط</th>
                  <th className="px-4 py-3 font-semibold">تاریخ</th>
                  <th className="px-4 py-3 font-semibold">اقدام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {progress.quizAttempts.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                      {att.lessonTitle}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">
                      {GRADE_LABELS[att.grade]}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-slate-100">
                      {toPersianDigits(att.scoreOutOf20)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      {toPersianDigits(att.percentage)}٪
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">
                      {toPersianDigits(att.correctCount)} صحیح / {toPersianDigits(att.wrongCount)} غلط
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                      {formatPersianDate(att.completedAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => onSelectLesson(att.lessonId)}
                        className="font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                      >
                        مرور درس
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Bookmarks & Watch History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              مباحث نشان‌شده ({toPersianDigits(bookmarkedLessons.length)})
            </h2>
          </div>
          {bookmarkedLessons.length === 0 ? (
            <p className="p-6 text-xs text-slate-500 dark:text-slate-400">
              مبحث نشان‌شده‌ای ندارید. روی آیکون نشان در صفحه دروس کلیک کنید تا اینجا ذخیره شوند.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {bookmarkedLessons.map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onSelectLesson(lesson.id)}
                  className="flex w-full items-center justify-between gap-3 px-6 py-3.5 text-right hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {lesson.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {GRADE_LABELS[lesson.grade]} · {lesson.chapterTitle}
                    </p>
                  </div>
                  <Play className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              تاریخچه ویدیوهای مشاهده‌شده
            </h2>
          </div>
          {watchedHistoryLessons.length === 0 ? (
            <p className="p-6 text-xs text-slate-500 dark:text-slate-400">
              هنوز ویدیویی به‌عنوان «مشاهده شده» ثبت نشده است.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {watchedHistoryLessons.slice(0, 8).map((item, idx) => (
                <button
                  key={`${item.lesson.id}-${idx}`}
                  type="button"
                  onClick={() => onSelectLesson(item.lesson.id)}
                  className="flex w-full items-center justify-between gap-3 px-6 py-3.5 text-right hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.lesson.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {GRADE_LABELS[item.lesson.grade]} · {formatPersianDate(item.watchedAt)}
                    </p>
                  </div>
                  <Play className="h-4 w-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
