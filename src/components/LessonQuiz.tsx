import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { Lesson, QuizAttempt } from '../types/math';
import { MathText } from './MathText';
import { toPersianDigits } from '../utils/aparat';

interface LessonQuizProps {
  lesson: Lesson;
  previousBestScore?: number | null;
  onCompleteQuiz: (attempt: QuizAttempt) => void;
}

const OPTION_LETTERS = ['الف', 'ب', 'ج', 'د'];

export const LessonQuiz: React.FC<LessonQuizProps> = ({
  lesson,
  previousBestScore,
  onCompleteQuiz,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<QuizAttempt | null>(null);

  // Reset quiz when lesson changes
  useEffect(() => {
    setSelectedAnswers({});
    setSubmitted(false);
    setResult(null);
  }, [lesson.id]);

  const totalQuestions = lesson.quiz.length;
  const answeredCount = Object.keys(selectedAnswers).length;

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx,
    }));
  };

  const handleSubmit = () => {
    if (totalQuestions === 0) return;

    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;

    for (const q of lesson.quiz) {
      const picked = selectedAnswers[q.id];
      if (picked === undefined) {
        unansweredCount++;
      } else if (picked === q.correctIndex) {
        correctCount++;
      } else {
        wrongCount++;
      }
    }

    const percentage = Math.round((correctCount / totalQuestions) * 100);
    const scoreOutOf20 = Number(((correctCount / totalQuestions) * 20).toFixed(2));

    const attempt: QuizAttempt = {
      id: `att_${Date.now()}`,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      grade: lesson.grade,
      scoreOutOf20,
      percentage,
      correctCount,
      wrongCount,
      unansweredCount,
      totalQuestions,
      completedAt: new Date().toISOString(),
    };

    setResult(attempt);
    setSubmitted(true);
    onCompleteQuiz(attempt);
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setResult(null);
  };

  if (totalQuestions === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        هنوز سوالی برای آزمونک این مبحث ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Score Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            آزمونک این مبحث ({toPersianDigits(totalQuestions)} سوال چهارگزینه‌ای)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            پاسخ هر سوال را انتخاب کنید و در پایان روی ثبت پاسخ‌ها کلیک کنید تا نمره و پاسخنامه
            تشریحی نمایش داده شود.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          <span>
            پاسخ‌داده‌شده: {toPersianDigits(answeredCount)} از {toPersianDigits(totalQuestions)}
          </span>
          {previousBestScore !== undefined && previousBestScore !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-sky-600 dark:text-sky-400">
                بهترین نمره قبلی: {toPersianDigits(previousBestScore)} از ۲۰
              </span>
            </>
          )}
        </div>
      </div>

      {/* Result Summary Panel */}
      {submitted && result && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                  result.scoreOutOf20 >= 16
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : result.scoreOutOf20 >= 12
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                }`}
              >
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  نتیجه آزمونک در کارنامه شما ثبت شد
                </p>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
                  نمره شما: {toPersianDigits(result.scoreOutOf20)} از ۲۰ ({toPersianDigits(result.percentage)}٪)
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>شرکت مجدد در آزمونک</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-center">
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">پاسخ صحیح</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
                {toPersianDigits(result.correctCount)}
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">پاسخ نادرست</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
                {toPersianDigits(result.wrongCount)}
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">بی‌پاسخ</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
                {toPersianDigits(result.unansweredCount)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-5">
        {lesson.quiz.map((q, qIdx) => {
          const picked = selectedAnswers[q.id];
          const isCorrect = submitted && picked === q.correctIndex;
          const isWrong = submitted && picked !== undefined && picked !== q.correctIndex;
          const isUnanswered = submitted && picked === undefined;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-8">
                  <span className="text-sky-600 dark:text-sky-400 ml-1.5 tabular-nums">
                    {toPersianDigits(qIdx + 1)}.
                  </span>
                  <MathText text={q.question} />
                </div>

                {submitted && (
                  <div className="shrink-0">
                    {isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>صحیح</span>
                      </span>
                    )}
                    {isWrong && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400 whitespace-nowrap">
                        <XCircle className="h-4 w-4" />
                        <span>نادرست</span>
                      </span>
                    )}
                    {isUnanswered && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
                        <HelpCircle className="h-4 w-4" />
                        <span>بی‌پاسخ</span>
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt, optIdx) => {
                  const isSelected = picked === optIdx;
                  const isCorrectOpt = q.correctIndex === optIdx;

                  let stateClass =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-sky-400 dark:hover:border-sky-600 text-slate-800 dark:text-slate-200';

                  if (!submitted && isSelected) {
                    stateClass =
                      'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100 ring-1 ring-sky-500';
                  } else if (submitted && isCorrectOpt) {
                    stateClass =
                      'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                  } else if (submitted && isSelected && !isCorrectOpt) {
                    stateClass =
                      'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-right text-sm transition-colors ${stateClass} ${
                        submitted ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 text-xs font-bold">
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="leading-7">
                          <MathText text={opt} />
                        </span>
                      </div>

                      {submitted && isCorrectOpt && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 shrink-0 whitespace-nowrap">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>گزینه صحیح</span>
                        </span>
                      )}
                      {submitted && isSelected && !isCorrectOpt && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-300 shrink-0 whitespace-nowrap">
                          <XCircle className="h-4 w-4" />
                          <span>پاسخ شما</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Descriptive Answer Key */}
              {submitted && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 text-xs sm:text-sm leading-7 text-slate-700 dark:text-slate-300">
                  <p className="font-bold text-slate-900 dark:text-slate-100 mb-1">
                    پاسخنامه تشریحی:
                  </p>
                  <MathText text={q.explanation} block />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Action Bar */}
      {!submitted && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {answeredCount < totalQuestions
                ? `هنوز به ${toPersianDigits(totalQuestions - answeredCount)} سوال پاسخ نداده‌اید (ثبت بدون پاسخ کامل نیز ممکن است).`
                : 'به تمام سوالات پاسخ دادید! برای مشاهده نمره و پاسخنامه تشریحی ثبت کنید.'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            className="rounded-xl bg-sky-600 hover:bg-sky-700 px-6 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap"
          >
            ثبت پاسخ‌ها و مشاهده نمره
          </button>
        </div>
      )}
    </div>
  );
};
