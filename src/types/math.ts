export type GradeLevel = 7 | 8 | 9 | 10 | 11 | 12;

export type StudyBranch = 'general' | 'riazi' | 'tajrobi' | 'ensani';

export type SimulationCategory = 'geometry' | 'functions' | 'probability' | 'limits';

export interface FormulaItem {
  id: string;
  title: string;
  latex: string;
  note: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface LessonComment {
  id: string;
  lessonId: string;
  authorName: string;
  authorRole: 'student' | 'teacher';
  content: string;
  createdAt: string;
  reply?: {
    authorName: string;
    content: string;
    createdAt: string;
  };
}

export interface Lesson {
  id: string;
  grade: GradeLevel;
  branches: StudyBranch[];
  chapterId: string;
  chapterTitle: string;
  order: number;
  title: string;
  summary: string;
  durationMinutes: number;
  aparatUrl: string;
  formulas: FormulaItem[];
  keyNotes: string[];
  quiz: QuizQuestion[];
}

export interface SimulationVideo {
  id: string;
  title: string;
  category: SimulationCategory;
  gradeTag: string;
  durationMinutes: number;
  description: string;
  aparatUrl: string;
  keyFormula: string;
}

export interface QuizAttempt {
  id: string;
  lessonId: string;
  lessonTitle: string;
  grade: GradeLevel;
  scoreOutOf20: number;
  percentage: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  totalQuestions: number;
  completedAt: string;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  contact: string; // email or mobile
  passwordHash: string; // local-only simple hash
  grade: GradeLevel;
  branch: StudyBranch;
  role: 'student' | 'admin';
  joinedAt: string;
}

export interface UserProgressData {
  watchedLessonIds: string[];
  watchHistory: { lessonId: string; watchedAt: string }[];
  bookmarkedLessonIds: string[];
  quizAttempts: QuizAttempt[];
  labInteractionsCount: number;
  xp: number;
  unlockedBadgeIds: string[];
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  iconName: 'award' | 'trophy' | 'flame' | 'compass' | 'book' | 'star';
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'courses'; grade?: GradeLevel; branch?: StudyBranch }
  | { page: 'lesson'; lessonId: string }
  | { page: 'lab'; tab?: 'interactive' | 'videos' }
  | { page: 'dashboard' }
  | { page: 'admin' };

export const APARAT_CHANNEL_URL = 'https://www.aparat.com/Mahla.abtahi';

export const GRADE_LABELS: Record<GradeLevel, string> = {
  7: 'پایه هفتم',
  8: 'پایه هشتم',
  9: 'پایه نهم',
  10: 'پایه دهم',
  11: 'پایه یازدهم',
  12: 'پایه دوازدهم',
};

export const BRANCH_LABELS: Record<StudyBranch, string> = {
  general: 'متوسطه اول (عمومی)',
  riazi: 'ریاضی و فیزیک',
  tajrobi: 'علوم تجربی',
  ensani: 'علوم انسانی',
};

export const SIMULATION_CATEGORY_LABELS: Record<SimulationCategory, string> = {
  geometry: 'هندسه و مثلثات',
  functions: 'توابع و نمودارها',
  probability: 'آمار و احتمال',
  limits: 'حد و مشتق',
};
