import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  FlaskConical,
  Play,
  CheckCircle2,
  Calculator,
  Sparkles,
  GraduationCap,
} from 'lucide-react';
import {
  APARAT_CHANNEL_URL,
  BRANCH_LABELS,
  GRADE_LABELS,
  GradeLevel,
  Lesson,
} from '../types/math';
import { toPersianDigits } from '../utils/aparat';

interface HomePageProps {
  lessons: Lesson[];
  watchedIds: string[];
  onNavigateCourses: (grade?: GradeLevel) => void;
  onSelectLesson: (lessonId: string) => void;
  onOpenLab: () => void;
  onOpenCalculator: () => void;
  onOpenTutor: () => void;
}

const HERO_IMG = './src/assets/images/hero_math_academy_1797422152166.jpg';
const LAB_IMG = './src/assets/images/lab_interactive_geometry_1797422152950.jpg';
const TEACHER_IMG = './src/assets/images/instructor_mahla_portrait_1797422153953.jpg';

export const HomePage: React.FC<HomePageProps> = ({
  lessons,
  watchedIds,
  onNavigateCourses,
  onSelectLesson,
  onOpenLab,
  onOpenCalculator,
  onOpenTutor,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [labImgFailed, setLabImgFailed] = useState(false);
  const [teacherImgFailed, setTeacherImgFailed] = useState(false);

  const grades: { grade: GradeLevel; levelLabel: string; focus: string }[] = [
    { grade: 7, levelLabel: 'متوسطه اول', focus: 'اعداد صحیح، جبر و معادله، هندسه پایه' },
    { grade: 8, levelLabel: 'متوسطه اول', focus: 'عددهای گویا، قضیه فیثاغورس، جبر و توان' },
    { grade: 9, levelLabel: 'متوسطه اول', focus: 'مجموعه‌ها، اتحادها و تجزیه، معادله خط' },
    { grade: 10, levelLabel: 'متوسطه دوم · ریاضی، تجربی، انسانی', focus: 'دنباله‌ها، سهمی و معادله درجه دوم، توابع' },
    { grade: 11, levelLabel: 'متوسطه دوم · ریاضی، تجربی، انسانی', focus: 'مثلثات، لگاریتم، حد و منطق ریاضی' },
    { grade: 12, levelLabel: 'متوسطه دوم · ریاضی، تجربی، انسانی', focus: 'مشتق، کاربرد مشتق، آمار و احتمال' },
  ];

  const featuredLessons = lessons.slice(0, 4);

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Split Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              آکادمی تخصصی ریاضی متوسطه اول و دوم · تدریس استاد مهلا ابطحی
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight leading-[1.25] text-slate-900 dark:text-slate-50">
              یادگیری مفهومی ریاضی پایه‌های هفتم تا دوازدهم، گام‌به‌گام و شهودی
            </h1>
            <p className="text-base leading-8 text-slate-600 dark:text-slate-300 max-w-xl">
              ویدیوهای تدریس منظم از کانال آپارات مهلا ابطحی، آزمونک‌های ۵ سوالی با پاسخنامه
              تشریحی و فرمول‌های استاندارد، آزمایشگاه تعاملی نمودارها و دستیار هوشمند رفع اشکال در
              یک پلتفرم یکپارچه.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigateCourses()}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-6 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap"
              >
                <span>شروع یادگیری دروس</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenLab}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap"
              >
                <FlaskConical className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <span>آزمایشگاه شبیه‌سازی ریاضی</span>
              </button>
              <a
                href={APARAT_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-colors whitespace-nowrap"
              >
                <span>کانال آپارات مهلا ابطحی</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMG}
                  alt="تصویرسازی علمی منحنی‌های ریاضی، سهمی و هندسه آکادمی مهلا ابطحی"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 p-8 text-sky-300">
                  <GraduationCap className="h-16 w-16 opacity-80" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-5 right-5 left-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-xs text-sky-300 font-medium">
                    ریاضی هفتم تا دوازدهم · حسابان، ریاضی تجربی و انسانی
                  </p>
                  <p className="text-base font-bold mt-1">
                    پخش مستقیم دروس + آزمونک ۵ سوالی با فرمول‌نویسی KaTeX
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Strip below hero split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-slate-200 dark:border-slate-800 py-6">
          <div className="space-y-1">
            <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
              {toPersianDigits('۶')} پایه تحصیلی
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              متوسطه اول (۷ تا ۹) و دوم (ریاضی، تجربی، انسانی)
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
              {toPersianDigits(lessons.length)} مبحث نمونه کامل
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              همراه با فرمول‌نامه، جزوه چاپی و آزمونک ۵ سوالی
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
              {toPersianDigits('۳')} شبیه‌ساز زنده
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              سهمی و مثلثات، دایره مثلثاتی و خط مماس مشتق
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
              {toPersianDigits('۲۴/۷')} دستیار سقراطی
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              رفع اشکال مرحله‌به‌مرحله با هوش مصنوعی
            </p>
          </div>
        </div>
      </section>

      {/* Grades 7-12 Curriculum Directory */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
              انتخاب پایه تحصیلی (هفتم تا دوازدهم)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
              پایه مورد نظر خود را انتخاب کنید تا به فهرست فصل‌ها، ویدیوهای تدریس و آزمونک‌ها دسترسی
              داشته باشید.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateCourses()}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>مشاهده همه دوره‌ها</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {grades.map((item) => {
            const gradeLessons = lessons.filter((l) => l.grade === item.grade);
            const completedCount = gradeLessons.filter((l) => watchedIds.includes(l.id)).length;

            return (
              <button
                key={item.grade}
                type="button"
                onClick={() => onNavigateCourses(item.grade)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-right hover:border-sky-400 dark:hover:border-sky-600 transition-all"
              >
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.levelLabel} · {toPersianDigits(gradeLessons.length)} جلسه فعال
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-50 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    ریاضی {GRADE_LABELS[item.grade]}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {item.focus}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {completedCount > 0
                      ? `${toPersianDigits(completedCount)} از ${toPersianDigits(gradeLessons.length)} تکمیل شده`
                      : 'آماده شروع یادگیری'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400">
                    <span>ورود به پایه</span>
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Sample Lessons */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            جلسات برگزیده برای شروع سریع
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            هر جلسه شامل ویدیوی آموزشی آپارات، فرمول‌نامه اختصاصی، پرسش و پاسخ و آزمونک ۵ سوالی
            تشریحی است.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {featuredLessons.map((lesson) => {
            const isWatched = watchedIds.includes(lesson.id);
            const branchText = lesson.branches.map((b) => BRANCH_LABELS[b]).join(' / ');
            return (
              <div
                key={lesson.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {GRADE_LABELS[lesson.grade]} · {branchText} ·{' '}
                      {toPersianDigits(lesson.durationMinutes)} دقیقه
                    </span>
                    {isWatched && (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>مشاهده شده</span>
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-slate-100">
                    {lesson.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400 line-clamp-2">
                    {lesson.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {toPersianDigits(lesson.formulas.length)} فرمول کلیدی · آزمونک ۵ سوالی
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectLesson(lesson.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>مشاهده جلسه</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Math Lab & Smart Tools Spotlight */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              آزمایشگاه ریاضی و ابزارهای هوشمند
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
              ریاضی را ببینید، لمس کنید و به‌صورت زنده آزمایش کنید
            </h2>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
              با اسلایدرهای تعاملی ضرایب سهمی و توابع مثلثاتی را تغییر دهید، زوایا را روی دایره
              مثلثاتی بچرخانید، با ماشین‌حساب نمودارکش هر تابعی را رسم کنید و هر زمان دچار ابهام
              شدید از دستیار هوشمند راهنمایی گام‌به‌گام بگیرید.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenLab}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap"
              >
                <FlaskConical className="h-4 w-4" />
                <span>ورود به آزمایشگاه</span>
              </button>
              <button
                type="button"
                onClick={onOpenCalculator}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
              >
                <Calculator className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <span>ماشین‌حساب و نمودارکش</span>
              </button>
              <button
                type="button"
                onClick={onOpenTutor}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <span>دستیار رفع اشکال</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[280px] bg-slate-900">
            {!labImgFailed ? (
              <img
                src={LAB_IMG}
                alt="آزمایشگاه شبیه‌سازی ریاضی، دایره مثلثاتی و هندسه تعاملی"
                referrerPolicy="no-referrer"
                onError={() => setLabImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-slate-900 text-sky-400">
                <FlaskConical className="h-14 w-14" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* About Instructor Mahla Abtahi */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center gap-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
          <div className="h-32 w-32 sm:h-40 sm:w-40 shrink-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
            {!teacherImgFailed ? (
              <img
                src={TEACHER_IMG}
                alt="استاد مهلا ابطحی - مدرس ریاضی متوسطه اول و دوم"
                referrerPolicy="no-referrer"
                onError={() => setTeacherImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sky-600">
                <BookOpen className="h-12 w-12" />
              </div>
            )}
          </div>

          <div className="space-y-3 text-center md:text-right flex-1">
            <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              درباره مدرس و کانال آموزشی
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
              استاد مهلا ابطحی
            </h2>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300 max-w-2xl">
              مدرس ریاضیات متوسطه اول و دوم با رویکرد تدریس مفهومی، شهودی و ساده‌سازی مباحث پیچیده
              حسابان، ریاضی تجربی و ریاضی انسانی. تمام جلسات ویدیویی این پلتفرم در همگامی با کانال
              رسمی آپارات استاد مهلا ابطحی منتشر می‌شوند تا دانش‌آموزان سراسر کشور به آموزش باکیفیت
              دسترسی رایگان و ساختاریافته داشته باشند.
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm">
              <a
                href={APARAT_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2 text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <span>مشاهده کانال رسمی در آپارات</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono" dir="ltr">
                aparat.com/Mahla.abtahi
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
