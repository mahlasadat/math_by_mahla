import {
  INITIAL_COMMENTS,
  INITIAL_LESSONS,
  INITIAL_SIMULATION_VIDEOS,
} from '../data/curriculum';
import {
  Lesson,
  LessonComment,
  QuizAttempt,
  SimulationVideo,
  StudentProfile,
  UserProgressData,
} from '../types/math';

const KEYS = {
  LESSONS: 'mahla_math_lessons_v1',
  SIM_VIDEOS: 'mahla_math_sim_videos_v2',
  COMMENTS: 'mahla_math_comments_v1',
  USERS: 'mahla_math_users_v1',
  CURRENT_USER_ID: 'mahla_math_current_user_id_v1',
  PROGRESS_PREFIX: 'mahla_math_progress_v1_',
  THEME: 'mahla_math_theme',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('LocalStorage write failed:', err);
  }
}

export function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `h_${Math.abs(hash).toString(36)}`;
}

// Repository interface designed so future DB integration only swaps this file
export const StorageRepo = {
  getLessons(): Lesson[] {
    const stored = safeRead<Lesson[] | null>(KEYS.LESSONS, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      safeWrite(KEYS.LESSONS, INITIAL_LESSONS);
      return INITIAL_LESSONS;
    }
    return stored;
  },

  saveLessons(lessons: Lesson[]): void {
    safeWrite(KEYS.LESSONS, lessons);
  },

  getSimulationVideos(): SimulationVideo[] {
    const stored = safeRead<SimulationVideo[] | null>(KEYS.SIM_VIDEOS, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      safeWrite(KEYS.SIM_VIDEOS, INITIAL_SIMULATION_VIDEOS);
      return INITIAL_SIMULATION_VIDEOS;
    }
    return stored;
  },

  saveSimulationVideos(videos: SimulationVideo[]): void {
    safeWrite(KEYS.SIM_VIDEOS, videos);
  },

  getComments(): LessonComment[] {
    const stored = safeRead<LessonComment[] | null>(KEYS.COMMENTS, null);
    if (!stored || !Array.isArray(stored)) {
      safeWrite(KEYS.COMMENTS, INITIAL_COMMENTS);
      return INITIAL_COMMENTS;
    }
    return stored;
  },

  saveComments(comments: LessonComment[]): void {
    safeWrite(KEYS.COMMENTS, comments);
  },

  getUsers(): StudentProfile[] {
    return safeRead<StudentProfile[]>(KEYS.USERS, []);
  },

  saveUsers(users: StudentProfile[]): void {
    safeWrite(KEYS.USERS, users);
  },

  getCurrentUser(): StudentProfile | null {
    const id = localStorage.getItem(KEYS.CURRENT_USER_ID);
    if (!id) return null;
    const users = this.getUsers();
    return users.find((u) => u.id === id) || null;
  },

  setCurrentUserId(id: string | null): void {
    if (!id) {
      localStorage.removeItem(KEYS.CURRENT_USER_ID);
    } else {
      localStorage.setItem(KEYS.CURRENT_USER_ID, id);
    }
  },

  getProgress(userId: string): UserProgressData {
    const key = `${KEYS.PROGRESS_PREFIX}${userId || 'guest'}`;
    return safeRead<UserProgressData>(key, {
      watchedLessonIds: [],
      watchHistory: [],
      bookmarkedLessonIds: [],
      quizAttempts: [],
      labInteractionsCount: 0,
      xp: 0,
      unlockedBadgeIds: [],
    });
  },

  saveProgress(userId: string, progress: UserProgressData): void {
    const key = `${KEYS.PROGRESS_PREFIX}${userId || 'guest'}`;
    safeWrite(key, progress);
  },

  evaluateBadges(
    progress: UserProgressData,
    lessons: Lesson[],
    hasCommented = false
  ): { updated: UserProgressData; newlyUnlocked: string[] } {
    const unlocked = new Set(progress.unlockedBadgeIds);
    const newlyUnlocked: string[] = [];

    const tryUnlock = (id: string, xpBonus: number) => {
      if (!unlocked.has(id)) {
        unlocked.add(id);
        newlyUnlocked.push(id);
        progress.xp += xpBonus;
      }
    };

    if (progress.watchedLessonIds.length >= 1) {
      tryUnlock('first-lesson', 50);
    }

    if (progress.quizAttempts.some((a) => a.scoreOutOf20 >= 20)) {
      tryUnlock('perfect-20', 120);
    }

    const highScoreLessonIds = new Set(
      progress.quizAttempts.filter((a) => a.scoreOutOf20 >= 16).map((a) => a.lessonId)
    );
    if (highScoreLessonIds.size >= 3) {
      tryUnlock('quiz-streak-3', 150);
    }

    // Check if any grade's lessons are all watched
    const grades = Array.from(new Set(lessons.map((l) => l.grade)));
    for (const g of grades) {
      const gradeLessons = lessons.filter((l) => l.grade === g);
      if (
        gradeLessons.length > 0 &&
        gradeLessons.every((gl) => progress.watchedLessonIds.includes(gl.id))
      ) {
        tryUnlock('chapter-master', 200);
        break;
      }
    }

    if (progress.labInteractionsCount >= 2) {
      tryUnlock('lab-explorer', 80);
    }

    if (hasCommented) {
      tryUnlock('active-scholar', 60);
    }

    return {
      updated: {
        ...progress,
        unlockedBadgeIds: Array.from(unlocked),
      },
      newlyUnlocked,
    };
  },

  recordQuizAttempt(
    userId: string,
    attempt: QuizAttempt,
    lessons: Lesson[]
  ): { progress: UserProgressData; newlyUnlocked: string[] } {
    const current = this.getProgress(userId);
    const xpGain = Math.round(attempt.correctCount * 15);
    const next: UserProgressData = {
      ...current,
      quizAttempts: [attempt, ...current.quizAttempts].slice(0, 60),
      xp: current.xp + xpGain,
    };
    const { updated, newlyUnlocked } = this.evaluateBadges(next, lessons);
    this.saveProgress(userId, updated);
    return { progress: updated, newlyUnlocked };
  },

  exportAllData(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        lessons: this.getLessons(),
        simulationVideos: this.getSimulationVideos(),
        comments: this.getComments(),
      },
      null,
      2
    );
  },

  resetSeedData(): void {
    safeWrite(KEYS.LESSONS, INITIAL_LESSONS);
    safeWrite(KEYS.SIM_VIDEOS, INITIAL_SIMULATION_VIDEOS);
    safeWrite(KEYS.COMMENTS, INITIAL_COMMENTS);
  },
};
