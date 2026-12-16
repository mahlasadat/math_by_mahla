import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  ExternalLink,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import { BADGE_DEFINITIONS } from './data/curriculum';
import { StorageRepo } from './services/storage';
import {
  APARAT_CHANNEL_URL,
  AppRoute,
  GradeLevel,
  Lesson,
  LessonComment,
  QuizAttempt,
  SimulationVideo,
  StudentProfile,
  UserProgressData,
} from './types/math';
import { HomePage } from './components/HomePage';
import { CoursesPage } from './components/CoursesPage';
import { LessonPage } from './components/LessonPage';
import { MathLabPage } from './components/MathLabPage';
import { DashboardPage } from './components/DashboardPage';
import { AdminPage } from './components/AdminPage';
import { AuthModal } from './components/AuthModal';
import { SearchModal } from './components/SearchModal';
import { CalculatorModal } from './components/CalculatorModal';
import { AiTutorWidget } from './components/AiTutorWidget';

export default function App() {
  const [route, setRoute] = useState<AppRoute>({ page: 'home' });
  const [lessons, setLessons] = useState<Lesson[]>(() => StorageRepo.getLessons());
  const [simulationVideos, setSimulationVideos] = useState<SimulationVideo[]>(() =>
    StorageRepo.getSimulationVideos()
  );
  const [comments, setComments] = useState<LessonComment[]>(() => StorageRepo.getComments());
  const [currentUser, setCurrentUser] = useState<StudentProfile | null>(() =>
    StorageRepo.getCurrentUser()
  );
  const userKey = currentUser?.id || 'guest';
  const [progress, setProgress] = useState<UserProgressData>(() =>
    StorageRepo.getProgress(userKey)
  );

  // UI Overlays & Theme
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Reload progress whenever active user switches
  useEffect(() => {
    setProgress(StorageRepo.getProgress(userKey));
  }, [userKey]);

  // Global keyboard shortcut Ctrl+K / Cmd+K for quick search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('mahla_math_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('mahla_math_theme', 'light');
      }
      return next;
    });
  };

  const notify = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  const navigate = (next: AppRoute) => {
    setRoute(next);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleWatched = (lessonId: string) => {
    const already = progress.watchedLessonIds.includes(lessonId);
    const nextWatched = already
      ? progress.watchedLessonIds.filter((id) => id !== lessonId)
      : [...progress.watchedLessonIds, lessonId];

    const nextHistory = already
      ? progress.watchHistory
      : [
          { lessonId, watchedAt: new Date().toISOString() },
          ...progress.watchHistory.filter((h) => h.lessonId !== lessonId),
        ].slice(0, 30);

    const base: UserProgressData = {
      ...progress,
      watchedLessonIds: nextWatched,
      watchHistory: nextHistory,
      xp: already ? progress.xp : progress.xp + 25,
    };

    const { updated, newlyUnlocked } = StorageRepo.evaluateBadges(base, lessons);
    StorageRepo.saveProgress(userKey, updated);
    setProgress(updated);

    if (newlyUnlocked.length > 0) {
      const badgeTitle = BADGE_DEFINITIONS.find((b) => b.id === newlyUnlocked[0])?.title;
      notify(`تبریک! نشان جدید «${badgeTitle}» باز شد و امتیاز دریافت کردید.`);
    } else if (!already) {
      notify('جلسه به‌عنوان مشاهده شده ثبت شد (+۲۵ امتیاز).');
    }
  };

  const handleToggleBookmark = (lessonId: string) => {
    const exists = progress.bookmarkedLessonIds.includes(lessonId);
    const next: UserProgressData = {
      ...progress,
      bookmarkedLessonIds: exists
        ? progress.bookmarkedLessonIds.filter((id) => id !== lessonId)
        : [lessonId, ...progress.bookmarkedLessonIds],
    };
    StorageRepo.saveProgress(userKey, next);
    setProgress(next);
    notify(exists ? 'از فهرست نشان‌شده‌ها حذف شد.' : 'مبحث به نشان‌شده‌های داشبورد اضافه شد.');
  };

  const handleCompleteQuiz = (attempt: QuizAttempt) => {
    const { progress: next, newlyUnlocked } = StorageRepo.recordQuizAttempt(
      userKey,
      attempt,
      lessons
    );
    setProgress(next);
    if (newlyUnlocked.length > 0) {
      const badgeTitle = BADGE_DEFINITIONS.find((b) => b.id === newlyUnlocked[0])?.title;
      notify(`آفرین! نشان افتخار «${badgeTitle}» برای شما فعال شد!`);
    } else {
      notify(`نمره ${attempt.scoreOutOf20} از ۲۰ در کارنامه شما ثبت شد.`);
    }
  };

  const handleLabInteract = () => {
    const nextBase: UserProgressData = {
      ...progress,
      labInteractionsCount: progress.labInteractionsCount + 1,
    };
    const { updated, newlyUnlocked } = StorageRepo.evaluateBadges(nextBase, lessons);
    StorageRepo.saveProgress(userKey, updated);
    setProgress(updated);
    if (newlyUnlocked.length > 0) {
      const badgeTitle = BADGE_DEFINITIONS.find((b) => b.id === newlyUnlocked[0])?.title;
      notify(`نشان «${badgeTitle}» در آزمایشگاه ریاضی باز شد!`);
    }
  };

  const handleAddComment = (lessonId: string, authorName: string, content: string) => {
    const newComment: LessonComment = {
      id: `cmt_${Date.now()}`,
      lessonId,
      authorName,
      authorRole: 'student',
      content,
      createdAt: new Date().toISOString(),
    };
    const nextComments = [newComment, ...comments];
    setComments(nextComments);
    StorageRepo.saveComments(nextComments);

    const { updated, newlyUnlocked } = StorageRepo.evaluateBadges(
      { ...progress, xp: progress.xp + 10 },
      lessons,
      true
    );
    StorageRepo.saveProgress(userKey, updated);
    setProgress(updated);
    if (newlyUnlocked.length > 0) {
      const badgeTitle = BADGE_DEFINITIONS.find((b) => b.id === newlyUnlocked[0])?.title;
      notify(`پرسش ثبت شد و نشان «${badgeTitle}» را کسب کردید!`);
    } else {
      notify('پرسش شما با موفقیت ثبت شد.');
    }
  };

  const handleAddTeacherReply = (commentId: string, replyContent: string) => {
    const nextComments = comments.map((c) =>
      c.id === commentId
        ? {
            ...c,
            reply: {
              authorName: 'استاد مهلا ابطحی',
              content: replyContent,
              createdAt: new Date().toISOString(),
            },
          }
        : c
    );
    setComments(nextComments);
    StorageRepo.saveComments(nextComments);
    notify('پاسخ رسمی استاد مهلا ابطحی ثبت شد.');
  };

  const handleSaveLessons = (next: Lesson[]) => {
    setLessons(next);
    StorageRepo.saveLessons(next);
  };

  const handleSaveSimVideos = (next: SimulationVideo[]) => {
    setSimulationVideos(next);
    StorageRepo.saveSimulationVideos(next);
  };

  const handleResetAll = () => {
    StorageRepo.resetSeedData();
    setLessons(StorageRepo.getLessons());
    setSimulationVideos(StorageRepo.getSimulationVideos());
    setComments(StorageRepo.getComments());
  };

  const activeLesson = useMemo(() => {
    if (route.page !== 'lesson') return null;
    return lessons.find((l) => l.id === route.lessonId) || lessons[0] || null;
  }, [route, lessons]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-50 hover:text-sky-600 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            مهلا ابطحی
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav
            aria-label="منوی اصلی"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={() => navigate({ page: 'courses' })}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-sky-600 dark:hover:text-sky-400 ${
                route.page === 'courses' || route.page === 'lesson'
                  ? 'text-sky-600 dark:text-sky-400 font-semibold'
                  : ''
              }`}
            >
              دوره‌ها
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'lab' })}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-sky-600 dark:hover:text-sky-400 ${
                route.page === 'lab' ? 'text-sky-600 dark:text-sky-400 font-semibold' : ''
              }`}
            >
              آزمایشگاه ریاضی
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'dashboard' })}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-sky-600 dark:hover:text-sky-400 ${
                route.page === 'dashboard' ? 'text-sky-600 dark:text-sky-400 font-semibold' : ''
              }`}
            >
              داشبورد
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'admin' })}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-sky-600 dark:hover:text-sky-400 ${
                route.page === 'admin' ? 'text-sky-600 dark:text-sky-400 font-semibold' : ''
              }`}
            >
              مدیریت
            </button>
            <a
              href={APARAT_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
            >
              <span>کانال آپارات</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action (plus mobile menu button on small screens) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => (currentUser ? navigate({ page: 'dashboard' }) : setAuthModalOpen(true))}
              className="rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              {currentUser ? currentUser.fullName : 'ورود / ثبت‌نام'}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((p) => !p)}
              aria-label="منوی موبایل"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-2">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="block w-full rounded-lg px-3 py-2 text-right text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              صفحه اصلی
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'courses' })}
              className="block w-full rounded-lg px-3 py-2 text-right text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              دوره‌های هفتم تا دوازدهم
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'lab' })}
              className="block w-full rounded-lg px-3 py-2 text-right text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              آزمایشگاه و شبیه‌سازی ریاضی
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'dashboard' })}
              className="block w-full rounded-lg px-3 py-2 text-right text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              داشبورد و کارنامه
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'admin' })}
              className="block w-full rounded-lg px-3 py-2 text-right text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              پنل مدیریت استاد
            </button>
            <a
              href={APARAT_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-sky-600 dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <span>کانال آپارات مهلا ابطحی</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1">
        {route.page === 'home' && (
          <HomePage
            lessons={lessons}
            watchedIds={progress.watchedLessonIds}
            onNavigateCourses={(grade?: GradeLevel) => navigate({ page: 'courses', grade })}
            onSelectLesson={(lessonId) => navigate({ page: 'lesson', lessonId })}
            onOpenLab={() => navigate({ page: 'lab' })}
            onOpenCalculator={() => setCalculatorOpen(true)}
            onOpenTutor={() => setTutorOpen(true)}
          />
        )}

        {route.page === 'courses' && (
          <CoursesPage
            lessons={lessons}
            initialGrade={route.grade}
            initialBranch={route.branch}
            watchedIds={progress.watchedLessonIds}
            bookmarkedIds={progress.bookmarkedLessonIds}
            onSelectLesson={(lessonId) => navigate({ page: 'lesson', lessonId })}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {route.page === 'lesson' && activeLesson && (
          <LessonPage
            lesson={activeLesson}
            allLessons={lessons}
            watchedIds={progress.watchedLessonIds}
            bookmarkedIds={progress.bookmarkedLessonIds}
            quizAttempts={progress.quizAttempts}
            comments={comments}
            currentUser={currentUser}
            onSelectLesson={(lessonId) => navigate({ page: 'lesson', lessonId })}
            onBackToCourses={() => navigate({ page: 'courses', grade: activeLesson.grade })}
            onToggleWatched={handleToggleWatched}
            onToggleBookmark={handleToggleBookmark}
            onCompleteQuiz={handleCompleteQuiz}
            onAddComment={handleAddComment}
            onAddTeacherReply={handleAddTeacherReply}
            onAskAiTutor={() => setTutorOpen(true)}
          />
        )}

        {route.page === 'lab' && (
          <MathLabPage
            simulationVideos={simulationVideos}
            initialTab={route.tab}
            onLabInteract={handleLabInteract}
          />
        )}

        {route.page === 'dashboard' && (
          <DashboardPage
            currentUser={currentUser}
            progress={progress}
            lessons={lessons}
            onOpenAuth={() => setAuthModalOpen(true)}
            onLogout={() => {
              StorageRepo.setCurrentUserId(null);
              setCurrentUser(null);
              notify('از حساب کاربری خود خارج شدید.');
            }}
            onSelectLesson={(lessonId) => navigate({ page: 'lesson', lessonId })}
          />
        )}

        {route.page === 'admin' && (
          <AdminPage
            lessons={lessons}
            simulationVideos={simulationVideos}
            onSaveLessons={handleSaveLessons}
            onSaveSimVideos={handleSaveSimVideos}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      {/* Clean Footer with Teacher Name & Direct Aparat Channel Link */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              آکادمی ریاضی استاد مهلا ابطحی
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              آموزش جامع و مفهومی ریاضی پایه‌های هفتم، هشتم، نهم، دهم، یازدهم و دوازدهم (ریاضی،
              تجربی و انسانی)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-400">
            <a
              href={APARAT_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              <span>کانال رسمی آپارات مهلا ابطحی</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              جستجوی سریع
            </button>
            <button
              type="button"
              onClick={() => setCalculatorOpen(true)}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              ماشین‌حساب علمی و نمودارکش
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              {isDark ? 'تم روشن' : 'تم تاریک'}
            </button>
          </div>
        </div>
      </footer>

      {/* Global Compact Utility Dock (Bottom Left): Theme, Search, Calculator, AI Tutor */}
      {!tutorOpen && (
        <div className="fixed bottom-4 left-4 z-40 flex items-center gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-1.5 shadow-lg backdrop-blur-md">
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'تغییر به تم روشن' : 'تغییر به تم تاریک'}
            aria-label={isDark ? 'تغییر به تم روشن' : 'تغییر به تم تاریک'}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            title="جستجوی سریع (Ctrl+K)"
            aria-label="جستجوی سریع"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setCalculatorOpen(true)}
            title="ماشین‌حساب علمی و نمودارکش"
            aria-label="ماشین‌حساب علمی و نمودارکش"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Calculator className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setTutorOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-3.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">دستیار رفع اشکال</span>
          </button>
        </div>
      )}

      {/* Toast Notification for XP / Badges / Actions */}
      {toastMessage && (
        <div className="fixed bottom-20 right-4 z-50 flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-900 dark:bg-slate-100 px-4 py-3 text-xs font-semibold text-white dark:text-slate-900 shadow-xl">
          <Trophy className="h-4 w-4 text-amber-400 dark:text-amber-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modals & Floating AI Tutor */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          notify(`خوش آمدید ${user.fullName}!`);
        }}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        lessons={lessons}
        onSelectLesson={(lessonId) => navigate({ page: 'lesson', lessonId })}
      />

      <CalculatorModal
        isOpen={calculatorOpen}
        onClose={() => setCalculatorOpen(false)}
      />

      <AiTutorWidget
        isOpen={tutorOpen}
        onClose={() => setTutorOpen(false)}
        activeLesson={activeLesson}
      />
    </div>
  );
}
