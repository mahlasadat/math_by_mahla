import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, BookOpen, Sigma, ArrowLeft } from 'lucide-react';
import { GRADE_LABELS, Lesson } from '../types/math';
import { MathFormula } from './MathText';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessons: Lesson[];
  onSelectLesson: (lessonId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  lessons,
  onSelectLesson,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        lessons: lessons.slice(0, 5),
        formulas: lessons.flatMap((l) =>
          l.formulas.slice(0, 1).map((f) => ({ lesson: l, formula: f }))
        ).slice(0, 4),
      };
    }

    const matchedLessons = lessons.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.chapterTitle.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        GRADE_LABELS[l.grade].includes(q) ||
        String(l.grade) === q
    );

    const matchedFormulas = lessons.flatMap((l) =>
      l.formulas
        .filter(
          (f) =>
            f.title.toLowerCase().includes(q) ||
            f.note.toLowerCase().includes(q) ||
            f.latex.toLowerCase().includes(q)
        )
        .map((f) => ({ lesson: l, formula: f }))
    );

    return {
      lessons: matchedLessons.slice(0, 8),
      formulas: matchedFormulas.slice(0, 6),
    };
  }, [lessons, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-16 sm:pt-24 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="جستجوی سریع در دروس و فرمول‌ها"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3.5">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در پایه‌ها، مباحث و فرمول‌ها (مثلاً: فیثاغورس، مشتق، دلتا، مثلثات)..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن جستجو"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-6">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
              {query.trim() ? 'مباحث و جلسات یافت‌شده' : 'مباحث پیشنهادی'}
            </p>
            {results.lessons.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
                مبحثی با این عبارت پیدا نشد.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {results.lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      onSelectLesson(lesson.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 px-4 py-3 text-right transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <BookOpen className="h-4 w-4 text-sky-600 dark:text-sky-400 mt-1 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {lesson.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {GRADE_LABELS[lesson.grade]} · {lesson.chapterTitle}
                        </p>
                      </div>
                    </div>
                    <ArrowLeft className="h-4 w-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {results.formulas.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                فرمول‌های مرتبط
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {results.formulas.map(({ lesson, formula }) => (
                  <button
                    key={formula.id}
                    type="button"
                    onClick={() => {
                      onSelectLesson(lesson.id);
                      onClose();
                    }}
                    className="flex flex-col items-start rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 text-right hover:border-sky-400 dark:hover:border-sky-600 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      <Sigma className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                      <span>{formula.title}</span>
                    </div>
                    <div className="my-2 w-full overflow-x-auto text-sm text-slate-900 dark:text-slate-100">
                      <MathFormula latex={formula.latex} />
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {GRADE_LABELS[lesson.grade]} · {lesson.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
