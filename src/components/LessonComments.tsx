import React, { useState } from 'react';
import { MessageSquare, Send, ShieldCheck, CornerDownLeft } from 'lucide-react';
import { LessonComment, StudentProfile } from '../types/math';
import { MathText } from './MathText';
import { formatPersianDate, toPersianDigits } from '../utils/aparat';

interface LessonCommentsProps {
  lessonId: string;
  comments: LessonComment[];
  currentUser: StudentProfile | null;
  onAddComment: (lessonId: string, authorName: string, content: string) => void;
  onAddTeacherReply: (commentId: string, replyContent: string) => void;
}

export const LessonComments: React.FC<LessonCommentsProps> = ({
  lessonId,
  comments,
  currentUser,
  onAddComment,
  onAddTeacherReply,
}) => {
  const [authorName, setAuthorName] = useState(currentUser?.fullName || '');
  const [content, setContent] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const lessonComments = comments.filter((c) => c.lessonId === lessonId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    const name = (currentUser?.fullName || authorName).trim() || 'دانش‌آموز مهمان';
    if (!trimmed) return;
    onAddComment(lessonId, name, trimmed);
    setContent('');
  };

  const handleReplySubmit = (commentId: string) => {
    const trimmed = replyDraft.trim();
    if (!trimmed) return;
    onAddTeacherReply(commentId, trimmed);
    setReplyDraft('');
    setReplyingToId(null);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          پرسش و پاسخ این جلسه ({toPersianDigits(lessonComments.length)} دیدگاه)
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          سوال یا ابهام خود را درباره این ویدیو بنویسید. می‌توانید فرمول‌ها را بین دو علامت{' '}
          <code className="font-mono text-sky-600 dark:text-sky-400" dir="ltr">
            $...$
          </code>{' '}
          وارد کنید.
        </p>
      </div>

      {/* New Question Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        {!currentUser && (
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              نام شما
            </label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="نام و نام خانوادگی (اختیاری)"
              className="w-full sm:max-w-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            متن پرسش از استاد مهلا ابطحی
          </label>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="مثلاً: استاد در دقیقه ۱۲ ویدیو چرا علامت ضریب $b$ تغییر کرد؟"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            required
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" />
            <span>ارسال پرسش</span>
          </button>
        </div>
      </form>

      {/* Comments Feed */}
      {lessonComments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
          <MessageSquare className="h-8 w-8 text-slate-400 mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            هنوز پرسشی برای این جلسه ثبت نشده است. اولین سوال را شما بپرسید!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {lessonComments.map((cmt) => (
            <div
              key={cmt.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {cmt.authorName}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {formatPersianDate(cmt.createdAt)}
                </span>
              </div>

              <div className="text-sm leading-7 text-slate-700 dark:text-slate-300">
                <MathText text={cmt.content} block />
              </div>

              {cmt.reply ? (
                <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-sky-800 dark:text-sky-300">
                      <ShieldCheck className="h-4 w-4" />
                      <span>{cmt.reply.authorName}</span>
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {formatPersianDate(cmt.reply.createdAt)}
                    </span>
                  </div>
                  <div className="text-sm leading-7 text-slate-800 dark:text-slate-200">
                    <MathText text={cmt.reply.content} block />
                  </div>
                </div>
              ) : (
                <div>
                  {replyingToId === cmt.id ? (
                    <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <textarea
                        rows={2}
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        placeholder="پاسخ رسمی استاد مهلا ابطحی را بنویسید..."
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                      />
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingToId(null);
                            setReplyDraft('');
                          }}
                          className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          انصراف
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReplySubmit(cmt.id)}
                          className="rounded-lg bg-sky-600 hover:bg-sky-700 px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                          ثبت پاسخ استاد
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setReplyingToId(cmt.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      <CornerDownLeft className="h-3.5 w-3.5" />
                      <span>ثبت پاسخ (نمای استاد)</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
