import React from 'react';
import { Download, Printer, BookMarked, Check } from 'lucide-react';
import katex from 'katex';
import { APARAT_CHANNEL_URL, GRADE_LABELS, Lesson } from '../types/math';
import { MathFormula, MathText } from './MathText';

interface FormulaSheetProps {
  lesson: Lesson;
}

export const FormulaSheet: React.FC<FormulaSheetProps> = ({ lesson }) => {
  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadHtmlSheet = () => {
    const formulasHtml = lesson.formulas
      .map((f) => {
        const rendered = katex.renderToString(f.latex, {
          displayMode: true,
          throwOnError: false,
        });
        return `
          <div class="card">
            <h3>${f.title}</h3>
            <div class="formula" dir="ltr">${rendered}</div>
            <p class="note">${f.note}</p>
          </div>
        `;
      })
      .join('');

    const notesHtml = lesson.keyNotes
      .map((n) => `<li>${n}</li>`)
      .join('');

    const doc = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>جزوه سریع - ${lesson.title}</title>
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <style>
    body { font-family: 'Vazirmatn', sans-serif; color: #0f172a; max-width: 820px; margin: 32px auto; padding: 0 20px; line-height: 1.8; }
    header { border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { font-size: 22px; margin: 0 0 6px; }
    .meta { color: #475569; font-size: 13px; }
    .card { border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px 20px; margin-bottom: 16px; }
    .card h3 { margin: 0 0 10px; font-size: 15px; color: #0369a1; }
    .formula { background: #f8fafc; padding: 12px; border-radius: 8px; text-align: center; margin-bottom: 10px; }
    .note { margin: 0; font-size: 13px; color: #334155; }
    footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <header>
    <div class="meta">آکادمی ریاضی استاد مهلا ابطحی · ${GRADE_LABELS[lesson.grade]} · ${lesson.chapterTitle}</div>
    <h1>جزوه سریع و فرمول‌نامه: ${lesson.title}</h1>
  </header>
  <section>
    ${formulasHtml}
  </section>
  <section>
    <h2>نکات طلایی امتحان و تست</h2>
    <ul>${notesHtml}</ul>
  </section>
  <footer>
    کانال رسمی آپارات استاد مهلا ابطحی: ${APARAT_CHANNEL_URL}
  </footer>
</body>
</html>`;

    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jozveh-${lesson.id}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            فرمول‌نامه و خلاصه نکات (جزوه سریع)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            مرور سریع فرمول‌های کلیدی این جلسه با فرمول‌نویسی استاندارد KaTeX و امکان چاپ یا دانلود
            جزوه.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            <span>ذخیره PDF / چاپ جزوه</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadHtmlSheet}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>دانلود فایل جزوه</span>
          </button>
        </div>
      </div>

      {/* Printable container targeted by @media print */}
      <div id="printable-formula-sheet" className="space-y-6">
        <div className="hidden print:block border-b-2 border-sky-600 pb-4 mb-6">
          <p className="text-xs text-slate-500">
            آکادمی ریاضی استاد مهلا ابطحی · {GRADE_LABELS[lesson.grade]} · {lesson.chapterTitle}
          </p>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            جزوه سریع و فرمول‌نامه: {lesson.title}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lesson.formulas.map((formula) => (
            <div
              key={formula.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-sky-700 dark:text-sky-400">
                <BookMarked className="h-4 w-4 shrink-0" />
                <span>{formula.title}</span>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 px-4 py-3 overflow-x-auto">
                <MathFormula latex={formula.latex} displayMode />
              </div>

              <p className="text-xs sm:text-sm leading-6 text-slate-600 dark:text-slate-300">
                <MathText text={formula.note} />
              </p>
            </div>
          ))}
        </div>

        {lesson.keyNotes.length > 0 && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              نکات طلایی امتحانی و تستی این جلسه
            </h3>
            <ul className="space-y-2.5">
              {lesson.keyNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-7 text-slate-700 dark:text-slate-300"
                >
                  <Check className="h-4 w-4 text-sky-600 dark:text-sky-400 mt-1.5 shrink-0" />
                  <span>
                    <MathText text={note} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
