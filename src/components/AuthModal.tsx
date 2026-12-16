import React, { useState } from 'react';
import { X, LogIn, UserPlus, AlertCircle } from 'lucide-react';
import {
  BRANCH_LABELS,
  GRADE_LABELS,
  GradeLevel,
  StudentProfile,
  StudyBranch,
} from '../types/math';
import { simpleHash, StorageRepo } from '../services/storage';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: StudentProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthSuccess }) => {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState<GradeLevel>(10);
  const [branch, setBranch] = useState<StudyBranch>('riazi');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const isHighSchool = grade >= 10;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedContact = contact.trim().toLowerCase();
    if (!trimmedContact) {
      setError('لطفاً ایمیل یا شماره موبایل خود را وارد کنید.');
      return;
    }
    if (password.length < 4) {
      setError('رمز عبور باید حداقل ۴ کاراکتر باشد.');
      return;
    }

    const users = StorageRepo.getUsers();

    if (mode === 'login') {
      const found = users.find(
        (u) => u.contact.toLowerCase() === trimmedContact && u.passwordHash === simpleHash(password)
      );
      if (!found) {
        setError('ایمیل/شماره موبایل یا رمز عبور نادرست است. در صورت نداشتن حساب، ثبت‌نام کنید.');
        return;
      }
      StorageRepo.setCurrentUserId(found.id);
      onAuthSuccess(found);
      onClose();
      return;
    }

    if (fullName.trim().length < 2) {
      setError('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }

    if (users.some((u) => u.contact.toLowerCase() === trimmedContact)) {
      setError('با این ایمیل یا شماره موبایل قبلاً ثبت‌نام شده است. لطفاً وارد شوید.');
      return;
    }

    const newUser: StudentProfile = {
      id: `usr_${Date.now()}`,
      fullName: fullName.trim(),
      contact: trimmedContact,
      passwordHash: simpleHash(password),
      grade,
      branch: isHighSchool ? branch : 'general',
      role: 'student',
      joinedAt: new Date().toISOString(),
    };

    StorageRepo.saveUsers([...users, newUser]);
    StorageRepo.setCurrentUserId(newUser.id);
    onAuthSuccess(newUser);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 id="auth-modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {mode === 'register' ? 'ثبت‌نام دانش‌آموز جدید' : 'ورود به حساب کاربری'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'register'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            <span>ثبت‌نام</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'login'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <LogIn className="h-4 w-4" />
            <span>ورود</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                نام و نام خانوادگی
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثلاً: مریم رضایی"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ایمیل یا شماره موبایل
            </label>
            <input
              type="text"
              dir="ltr"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="09123456789 یا student@email.com"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-left text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              رمز عبور
            </label>
            <input
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="حداقل ۴ کاراکتر"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-left text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              required
            />
          </div>

          {mode === 'register' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  پایه تحصیلی
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(Number(e.target.value) as GradeLevel)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                >
                  {([7, 8, 9, 10, 11, 12] as GradeLevel[]).map((g) => (
                    <option key={g} value={g}>
                      {GRADE_LABELS[g]}
                    </option>
                  ))}
                </select>
              </div>

              {isHighSchool && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    رشته تحصیلی
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value as StudyBranch)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                  >
                    <option value="riazi">{BRANCH_LABELS.riazi}</option>
                    <option value="tajrobi">{BRANCH_LABELS.tajrobi}</option>
                    <option value="ensani">{BRANCH_LABELS.ensani}</option>
                  </select>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 py-2.5 px-4 text-sm font-semibold text-white transition-colors"
          >
            {mode === 'register' ? 'ساخت حساب و ورود به داشبورد' : 'ورود به آکادمی'}
          </button>

          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
            اطلاعات کاربری و کارنامه شما با امنیت در مرورگر (localStorage) ذخیره می‌شود.
          </p>
        </form>
      </div>
    </div>
  );
};
