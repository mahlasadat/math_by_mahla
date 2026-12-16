import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Send,
  Sparkles,
  Loader2,
  Trash2,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { GRADE_LABELS, Lesson } from '../types/math';
import { MathText } from './MathText';

interface ChatItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface AiTutorWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  activeLesson: Lesson | null;
}

export const AiTutorWidget: React.FC<AiTutorWidgetProps> = ({
  isOpen,
  onClose,
  activeLesson,
}) => {
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'سلام! من دستیار هوشمند رفع اشکال ریاضی در آکادمی استاد مهلا ابطحی هستم. هر سوال ریاضی از پایه هفتم تا دوازدهم داری بپرس تا قدم‌به‌قدم با هم حلش کنیم (بدون اینکه یک‌جا جواب رو لو بدم، مگر خودت بخوای!).',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendMessage = async (customText?: string, revealAnswer = false) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    setError('');
    const userMsg: ChatItem = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!customText) setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/math-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          revealAnswer,
          history: messages
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({ role: m.role, content: m.content })),
          lessonContext: activeLesson
            ? {
                title: activeLesson.title,
                gradeLabel: GRADE_LABELS[activeLesson.grade],
                chapterTitle: activeLesson.chapterTitle,
              }
            : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'خطا در دریافت پاسخ از دستیار هوشمند');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: data.reply,
        },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'ارتباط با سرور برقرار نشد.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const quickPrompts = activeLesson
    ? [
        `یک راهنمایی برای شروع درک «${activeLesson.title}» بده`,
        'یک مثال تمرینی سطح متوسط از این مبحث طرح کن تا با هم حل کنیم',
      ]
    : [
        'چطور معادله $2x^2 - 5x + 2 = 0$ را با دلتا حل کنم؟',
        'تفاوت جایگشت و ترکیب را با یک مثال ساده توضیح بده',
      ];

  return (
    <div
      className="fixed bottom-4 left-4 z-50 flex h-[540px] max-h-[82vh] w-[calc(100vw-2rem)] sm:w-[410px] flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl"
      role="dialog"
      aria-label="دستیار هوشمند رفع اشکال ریاضی"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white shrink-0">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
              دستیار هوشمند رفع اشکال ریاضی
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {activeLesson
                ? `مرتبط با: ${activeLesson.title}`
                : 'راهنمایی گام‌به‌گام (روش سقراطی)'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMessages([messages[0]]);
              setError('');
            }}
            title="پاک کردن گفتگو"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن دستیار هوشمند"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-7 ${
                m.role === 'user'
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200'
              }`}
            >
              <MathText text={m.content} block />
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-end">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600" />
              <span>در حال بررسی گام بعدی...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {messages.length <= 2 && !loading && (
          <div className="space-y-1.5 pt-2">
            <p className="text-[11px] text-slate-400">پیشنهاد برای شروع:</p>
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => sendMessage(qp)}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400 dark:hover:border-sky-600 px-3 py-2 text-right text-xs text-slate-700 dark:text-slate-300 transition-colors"
              >
                <MathText text={qp} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input & Reveal Full Answer Option */}
      <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-3 space-y-2">
        {messages.length > 2 && !loading && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                sendMessage('لطفاً حل کامل و نهایی همین مسئله را مرحله‌به‌مرحله بنویس.', true)
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>درخواست نمایش حل کامل</span>
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="سوال ریاضی یا گام حلت رو بنویس..."
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="ارسال سوال"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white transition-colors shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
