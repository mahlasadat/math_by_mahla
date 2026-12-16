import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Save,
  Download,
  RotateCcw,
  CheckCircle2,
  ClipboardEdit,
  Video,
  Film,
} from 'lucide-react';
import {
  BRANCH_LABELS,
  FormulaItem,
  GRADE_LABELS,
  GradeLevel,
  Lesson,
  QuizQuestion,
  SIMULATION_CATEGORY_LABELS,
  SimulationCategory,
  SimulationVideo,
  StudyBranch,
} from '../types/math';
import { parseAparatUrl, toPersianDigits } from '../utils/aparat';
import { MathFormula, MathText } from './MathText';
import { StorageRepo } from '../services/storage';

interface AdminPageProps {
  lessons: Lesson[];
  simulationVideos: SimulationVideo[];
  onSaveLessons: (next: Lesson[]) => void;
  onSaveSimVideos: (next: SimulationVideo[]) => void;
  onResetAll: () => void;
}

const ALL_GRADES: GradeLevel[] = [7, 8, 9, 10, 11, 12];

export const AdminPage: React.FC<AdminPageProps> = ({
  lessons,
  simulationVideos,
  onSaveLessons,
  onSaveSimVideos,
  onResetAll,
}) => {
  const [adminTab, setAdminTab] = useState<'lessons' | 'quizzes' | 'simulations'>('lessons');
  const [feedback, setFeedback] = useState('');

  // --- Lesson Editor State ---
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [grade, setGrade] = useState<GradeLevel>(10);
  const [branches, setBranches] = useState<StudyBranch[]>(['riazi', 'tajrobi']);
  const [chapterTitle, setChapterTitle] = useState('فصل سوم: تابع و نمودارها');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [aparatUrl, setAparatUrl] = useState('');
  const [formulaTitle, setFormulaTitle] = useState('');
  const [formulaLatex, setFormulaLatex] = useState('');
  const [formulaNote, setFormulaNote] = useState('');
  const [formulas, setFormulas] = useState<FormulaItem[]>([]);
  const [keyNotesText, setKeyNotesText] = useState('');

  // --- Quiz Editor State ---
  const [selectedQuizLessonId, setSelectedQuizLessonId] = useState<string>(lessons[0]?.id || '');
  const selectedQuizLesson = lessons.find((l) => l.id === selectedQuizLessonId) || null;
  const [newQText, setNewQText] = useState('');
  const [newOpt0, setNewOpt0] = useState('');
  const [newOpt1, setNewOpt1] = useState('');
  const [newOpt2, setNewOpt2] = useState('');
  const [newOpt3, setNewOpt3] = useState('');
  const [newCorrectIdx, setNewCorrectIdx] = useState<0 | 1 | 2 | 3>(0);
  const [newExplanation, setNewExplanation] = useState('');

  // --- Simulation Video Editor State ---
  const [simTitle, setSimTitle] = useState('');
  const [simCategory, setSimCategory] = useState<SimulationCategory>('functions');
  const [simGradeTag, setSimGradeTag] = useState('پایه دهم و یازدهم');
  const [simDuration, setSimDuration] = useState(8);
  const [simAparatUrl, setSimAparatUrl] = useState('');
  const [simFormula, setSimFormula] = useState('y = ax^2 + bx + c');
  const [simDesc, setSimDesc] = useState('');

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 4000);
  };

  const parsedPreview = parseAparatUrl(aparatUrl);

  const toggleBranch = (br: StudyBranch) => {
    setBranches((prev) =>
      prev.includes(br) ? (prev.length > 1 ? prev.filter((x) => x !== br) : prev) : [...prev, br]
    );
  };

  const handleLoadLessonForEdit = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setGrade(lesson.grade);
    setBranches(lesson.branches);
    setChapterTitle(lesson.chapterTitle);
    setTitle(lesson.title);
    setSummary(lesson.summary);
    setDurationMinutes(lesson.durationMinutes);
    setAparatUrl(lesson.aparatUrl);
    setFormulas(lesson.formulas);
    setKeyNotesText(lesson.keyNotes.join('\n'));
    setAdminTab('lessons');
  };

  const resetLessonForm = () => {
    setEditingLessonId(null);
    setTitle('');
    setSummary('');
    setAparatUrl('');
    setFormulas([]);
    setKeyNotesText('');
  };

  const handleAddFormulaToLesson = () => {
    if (!formulaTitle.trim() || !formulaLatex.trim()) return;
    setFormulas((prev) => [
      ...prev,
      {
        id: `f_${Date.now()}`,
        title: formulaTitle.trim(),
        latex: formulaLatex.trim(),
        note: formulaNote.trim() || 'نکته کلیدی فرمول',
      },
    ]);
    setFormulaTitle('');
    setFormulaLatex('');
    setFormulaNote('');
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !aparatUrl.trim()) return;

    const finalBranches: StudyBranch[] = grade < 10 ? ['general'] : branches;
    const notesList = keyNotesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingLessonId) {
      const updated = lessons.map((l) =>
        l.id === editingLessonId
          ? {
              ...l,
              grade,
              branches: finalBranches,
              chapterTitle: chapterTitle.trim() || 'فصل جدید',
              title: title.trim(),
              summary: summary.trim(),
              durationMinutes: Number(durationMinutes) || 20,
              aparatUrl: aparatUrl.trim(),
              formulas,
              keyNotes: notesList,
            }
          : l
      );
      onSaveLessons(updated);
      showToast('تغییرات مبحث با موفقیت ذخیره شد.');
      resetLessonForm();
      return;
    }

    const newLesson: Lesson = {
      id: `lsn_${Date.now()}`,
      grade,
      branches: finalBranches,
      chapterId: `ch_${Date.now()}`,
      chapterTitle: chapterTitle.trim() || 'فصل جدید',
      order: lessons.filter((l) => l.grade === grade).length + 1,
      title: title.trim(),
      summary: summary.trim() || 'آموزش مفهومی این مبحث توسط استاد مهلا ابطحی.',
      durationMinutes: Number(durationMinutes) || 20,
      aparatUrl: aparatUrl.trim(),
      formulas:
        formulas.length > 0
          ? formulas
          : [
              {
                id: `f_def_${Date.now()}`,
                title: 'رابطه اصلی درس',
                latex: 'y = f(x)',
                note: 'می‌توانید فرمول‌های درس را از پنل مدیریت ویرایش کنید.',
              },
            ],
      keyNotes: notesList.length > 0 ? notesList : ['پس از مشاهده ویدیو، آزمونک ۵ سوالی را حل کنید.'],
      quiz: [
        {
          id: `q_init_${Date.now()}`,
          question: `کدام گزینه درباره «${title.trim()}» صحیح است؟ (از تب مدیریت آزمونک قابل ویرایش است)`,
          options: ['گزینه اول (صحیح)', 'گزینه دوم', 'گزینه سوم', 'گزینه چهارم'],
          correctIndex: 0,
          explanation: 'پاسخ تشریحی این سوال را از بخش مدیریت آزمونک تکمیل کنید.',
        },
      ],
    };

    onSaveLessons([...lessons, newLesson]);
    setSelectedQuizLessonId(newLesson.id);
    showToast('مبحث جدید اضافه شد! اکنون می‌توانید سوالات آزمونک آن را نیز تکمیل کنید.');
    resetLessonForm();
  };

  const handleDeleteLesson = (id: string) => {
    const next = lessons.filter((l) => l.id !== id);
    onSaveLessons(next);
    showToast('مبحث انتخاب‌شده حذف شد.');
  };

  const handleAddQuizQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuizLesson || !newQText.trim()) return;
    const newQ: QuizQuestion = {
      id: `q_${Date.now()}`,
      question: newQText.trim(),
      options: [
        newOpt0.trim() || 'گزینه ۱',
        newOpt1.trim() || 'گزینه ۲',
        newOpt2.trim() || 'گزینه ۳',
        newOpt3.trim() || 'گزینه ۴',
      ],
      correctIndex: newCorrectIdx,
      explanation: newExplanation.trim() || 'پاسخ تشریحی توسط استاد ثبت شده است.',
    };
    const next = lessons.map((l) =>
      l.id === selectedQuizLesson.id ? { ...l, quiz: [...l.quiz, newQ] } : l
    );
    onSaveLessons(next);
    setNewQText('');
    setNewOpt0('');
    setNewOpt1('');
    setNewOpt2('');
    setNewOpt3('');
    setNewExplanation('');
    showToast('سوال جدید به آزمونک این مبحث اضافه شد.');
  };

  const handleDeleteQuizQuestion = (lessonId: string, qId: string) => {
    const next = lessons.map((l) =>
      l.id === lessonId ? { ...l, quiz: l.quiz.filter((q) => q.id !== qId) } : l
    );
    onSaveLessons(next);
    showToast('سوال از آزمونک حذف شد.');
  };

  const handleAddSimVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simTitle.trim() || !simAparatUrl.trim()) return;
    const item: SimulationVideo = {
      id: `sim_${Date.now()}`,
      title: simTitle.trim(),
      category: simCategory,
      gradeTag: simGradeTag.trim() || 'همه پایه‌ها',
      durationMinutes: Number(simDuration) || 8,
      description: simDesc.trim() || 'ویدیوی شبیه‌سازی مفهومی ریاضی',
      aparatUrl: simAparatUrl.trim(),
      keyFormula: simFormula.trim() || 'y = f(x)',
    };
    onSaveSimVideos([item, ...simulationVideos]);
    setSimTitle('');
    setSimAparatUrl('');
    setSimDesc('');
    showToast('فیلم شبیه‌سازی جدید به آزمایشگاه اضافه شد.');
  };

  const handleExportJson = () => {
    const dataStr = StorageRepo.exportAllData();
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mahla-math-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
            مدیریت محتوای آموزشی استاد مهلا ابطحی
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            پنل مدیریت دروس، ویدیوهای آپارات و آزمونک‌ها
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            مباحث جدید اضافه کنید، لینک عادی آپارات را به پلیر تبدیل کنید و سوالات ۵ گزینه‌ای را
            مدیریت نمایید. تغییرات فوراً در localStorage ذخیره می‌شوند.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>خروجی JSON پشتیبان</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResetAll();
              showToast('داده‌های نمونه اولیه بازیابی شدند.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>بازنشانی نمونه اولیه</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1.5 w-fit">
        <button
          type="button"
          onClick={() => setAdminTab('lessons')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            adminTab === 'lessons'
              ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Video className="h-4 w-4" />
          <span>مدیریت مباحث و ویدیوها ({toPersianDigits(lessons.length)})</span>
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('quizzes')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            adminTab === 'quizzes'
              ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <ClipboardEdit className="h-4 w-4" />
          <span>مدیریت سوالات آزمونک‌ها</span>
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('simulations')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            adminTab === 'simulations'
              ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Film className="h-4 w-4" />
          <span>فیلم‌های آزمایشگاه ({toPersianDigits(simulationVideos.length)})</span>
        </button>
      </div>

      {/* ==================== TAB 1: LESSONS CRUD ==================== */}
      {adminTab === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveLesson}
            className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editingLessonId ? 'ویرایش مبحث انتخاب‌شده' : 'افزودن مبحث آموزشی جدید'}
              </h2>
              {editingLessonId && (
                <button
                  type="button"
                  onClick={resetLessonForm}
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  انصراف از ویرایش
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  پایه تحصیلی
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(Number(e.target.value) as GradeLevel)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                >
                  {ALL_GRADES.map((g) => (
                    <option key={g} value={g}>
                      {GRADE_LABELS[g]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  مدت ویدیو (دقیقه)
                </label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {grade >= 10 && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  رشته‌های مرتبط (متوسطه دوم)
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['riazi', 'tajrobi', 'ensani'] as StudyBranch[]).map((br) => (
                    <button
                      key={br}
                      type="button"
                      onClick={() => toggleBranch(br)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        branches.includes(br)
                          ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {BRANCH_LABELS[br]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  عنوان فصل
                </label>
                <input
                  type="text"
                  value={chapterTitle}
                  onChange={(e) => setChapterTitle(e.target.value)}
                  placeholder="مثلاً: فصل سوم: تابع و معادلات"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  عنوان جلسه / مبحث
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلاً: آشنایی با تابع خطی و شیب خط"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                لینک عادی ویدیوی آپارات (تبدیل خودکار به Embed)
              </label>
              <input
                type="text"
                dir="ltr"
                value={aparatUrl}
                onChange={(e) => setAparatUrl(e.target.value)}
                placeholder="https://www.aparat.com/v/abc1234"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-left font-mono text-slate-900 dark:text-slate-100"
                required
              />
              {aparatUrl.trim() && (
                <p
                  className={`mt-1.5 text-[11px] font-mono ${
                    parsedPreview.valid
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                  dir="ltr"
                >
                  {parsedPreview.valid
                    ? `Embed ready: ${parsedPreview.embedUrl}`
                    : 'Invalid Aparat URL — format: https://www.aparat.com/v/HASH'}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                توضیحات خلاصه جلسه
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="توضیح کوتاه درباره مفاهیم تدریس‌شده در این ویدیو..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Key Formulas Builder */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-3">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                افزودن فرمول‌های کلیدی (LaTeX / KaTeX)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={formulaTitle}
                  onChange={(e) => setFormulaTitle(e.target.value)}
                  placeholder="نام فرمول (مثلاً: شیب خط)"
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={formulaLatex}
                  onChange={(e) => setFormulaLatex(e.target.value)}
                  placeholder="m = \frac{y_2 - y_1}{x_2 - x_1}"
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-left text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formulaNote}
                  onChange={(e) => setFormulaNote(e.target.value)}
                  placeholder="توضیح کوتاه کاربرد فرمول"
                  className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleAddFormulaToLesson}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>افزودن فرمول</span>
                </button>
              </div>
              {formulaLatex.trim() && (
                <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 text-center">
                  <MathFormula latex={formulaLatex} />
                </div>
              )}
              {formulas.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  {formulas.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {f.title}:
                      </span>
                      <MathFormula latex={f.latex} />
                      <button
                        type="button"
                        onClick={() => setFormulas((prev) => prev.filter((x) => x.id !== f.id))}
                        className="text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                نکات طلایی جزوه (هر نکته در یک خط)
              </label>
              <textarea
                rows={2}
                value={keyNotesText}
                onChange={(e) => setKeyNotesText(e.target.value)}
                placeholder="نکته اول...&#10;نکته دوم..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors"
            >
              <Save className="h-4 w-4" />
              <span>{editingLessonId ? 'ذخیره تغییرات مبحث' : 'ثبت مبحث جدید'}</span>
            </button>
          </form>

          {/* Existing Lessons List */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                فهرست مباحث ثبت‌شده
              </h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[640px] overflow-y-auto">
              {lessons.map((l) => (
                <div key={l.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {l.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {GRADE_LABELS[l.grade]} · {toPersianDigits(l.quiz.length)} سوال آزمونک
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLoadLessonForEdit(l)}
                      className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLesson(l.id)}
                      aria-label="حذف مبحث"
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: QUIZZES CRUD ==================== */}
      {adminTab === 'quizzes' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              انتخاب مبحث برای ویرایش یا افزودن سوالات آزمونک:
            </label>
            <select
              value={selectedQuizLessonId}
              onChange={(e) => setSelectedQuizLessonId(e.target.value)}
              className="w-full max-w-xl rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            >
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {GRADE_LABELS[l.grade]} — {l.title} ({toPersianDigits(l.quiz.length)} سوال)
                </option>
              ))}
            </select>
          </div>

          {selectedQuizLesson && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleAddQuizQuestion}
                className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  افزودن سوال جدید (پشتیبانی کامل از $LaTeX$)
                </h3>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    صورت سوال
                  </label>
                  <textarea
                    rows={2}
                    value={newQText}
                    onChange={(e) => setNewQText(e.target.value)}
                    placeholder="مثلاً: حاصل $\sqrt{25} + 3^2$ کدام است؟"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                    required
                  />
                  {newQText.trim() && (
                    <div className="mt-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-xs">
                      <span className="text-slate-400 ml-1">پیش‌نمایش:</span>
                      <MathText text={newQText} />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newOpt0}
                    onChange={(e) => setNewOpt0(e.target.value)}
                    placeholder="گزینه الف (مثلاً: $14$)"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                    required
                  />
                  <input
                    type="text"
                    value={newOpt1}
                    onChange={(e) => setNewOpt1(e.target.value)}
                    placeholder="گزینه ب"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                    required
                  />
                  <input
                    type="text"
                    value={newOpt2}
                    onChange={(e) => setNewOpt2(e.target.value)}
                    placeholder="گزینه ج"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                    required
                  />
                  <input
                    type="text"
                    value={newOpt3}
                    onChange={(e) => setNewOpt3(e.target.value)}
                    placeholder="گزینه د"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    گزینه صحیح
                  </label>
                  <select
                    value={newCorrectIdx}
                    onChange={(e) => setNewCorrectIdx(Number(e.target.value) as 0 | 1 | 2 | 3)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value={0}>گزینه الف</option>
                    <option value={1}>گزینه ب</option>
                    <option value={2}>گزینه ج</option>
                    <option value={3}>گزینه د</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    پاسخنامه تشریحی
                  </label>
                  <textarea
                    rows={2}
                    value={newExplanation}
                    onChange={(e) => setNewExplanation(e.target.value)}
                    placeholder="توضیح مرحله‌به‌مرحله حل سوال..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  <span>افزودن سوال به آزمونک</span>
                </button>
              </form>

              <div className="lg:col-span-6 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  سوالات ثبت‌شده برای «{selectedQuizLesson.title}» (
                  {toPersianDigits(selectedQuizLesson.quiz.length)} سوال)
                </h3>
                {selectedQuizLesson.quiz.map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-6">
                        <span className="text-sky-600 ml-1">{toPersianDigits(idx + 1)}.</span>
                        <MathText text={q.question} />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuizQuestion(selectedQuizLesson.id, q.id)}
                        className="text-rose-500 hover:text-rose-700 shrink-0"
                        aria-label="حذف سوال"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                      پاسخ صحیح: <MathText text={q.options[q.correctIndex]} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: SIMULATION VIDEOS CRUD ==================== */}
      {adminTab === 'simulations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddSimVideo}
            className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              افزودن فیلم شبیه‌سازی به آزمایشگاه ریاضی
            </h2>
            <input
              type="text"
              value={simTitle}
              onChange={(e) => setSimTitle(e.target.value)}
              placeholder="عنوان فیلم شبیه‌سازی"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={simCategory}
                onChange={(e) => setSimCategory(e.target.value as SimulationCategory)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                {(Object.keys(SIMULATION_CATEGORY_LABELS) as SimulationCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {SIMULATION_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={simGradeTag}
                onChange={(e) => setSimGradeTag(e.target.value)}
                placeholder="مناسب پایه..."
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                dir="ltr"
                value={simAparatUrl}
                onChange={(e) => setSimAparatUrl(e.target.value)}
                placeholder="لینک یوتیوب یا آپارات (youtube.com/watch?v=...)"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono text-left text-slate-900 dark:text-slate-100"
                required
              />
              <input
                type="number"
                min={1}
                value={simDuration}
                onChange={(e) => setSimDuration(Number(e.target.value))}
                placeholder="مدت (دقیقه)"
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <input
              type="text"
              dir="ltr"
              value={simFormula}
              onChange={(e) => setSimFormula(e.target.value)}
              placeholder="فرمول کلیدی LaTeX"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono text-left text-slate-900 dark:text-slate-100"
            />
            <textarea
              rows={2}
              value={simDesc}
              onChange={(e) => setSimDesc(e.target.value)}
              placeholder="توضیح کوتاه شبیه‌سازی..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2.5 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>افزودن به گالری شبیه‌سازی</span>
            </button>
          </form>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
            {simulationVideos.map((v) => (
              <div key={v.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                    {v.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {SIMULATION_CATEGORY_LABELS[v.category]} · {v.gradeTag}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSaveSimVideos(simulationVideos.filter((x) => x.id !== v.id))}
                  className="text-rose-500 hover:text-rose-700 shrink-0"
                  aria-label="حذف ویدیو"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
