import { AiPerformanceReview, AttemptRecord, Question, UserState } from '@/types';
import { calculateLevel } from './scoring';
import {
  applyRevisionReviewResult,
  isDueForRevision,
  toggleBookmarkInQueue,
  upsertMistakeInQueue,
} from './srs';
import { diffCalendarDays, summarizePrompt, toLocalDateKey } from './utils';

const STORAGE_KEY = 'preppulse_user_state_v1';

export function createInitialUserState(): UserState {
  return {
    updatedAt: undefined,
    xp: 0,
    level: 1,
    currentStreakDays: 0,
    longestStreakDays: 0,
    lastActiveDate: null,
    dailyChallengeCompletedDate: null,
    attempts: [],
    revisionQueue: {},
    questionBankCache: {},
    activityByDate: {},
    latestAiReview: null,
  };
}

export interface StorageAdapter {
  load(): UserState;
  save(state: UserState): void;
  reset(): UserState;
}

/**
 * LocalStorage implementation of StorageAdapter.
 * Can be swapped for an HTTP/DB adapter without changing UI or domain callers.
 */
export const storageAdapter: StorageAdapter = {
  load(): UserState {
    if (typeof window === 'undefined') {
      return createInitialUserState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialUserState();
      const parsed = JSON.parse(raw) as Partial<UserState>;
      return {
        ...createInitialUserState(),
        ...parsed,
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
        revisionQueue: parsed.revisionQueue ?? {},
        questionBankCache: parsed.questionBankCache ?? {},
        activityByDate: parsed.activityByDate ?? {},
      };
    } catch {
      return createInitialUserState();
    }
  },
  save(state: UserState): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  },
  reset(): UserState {
    const fresh = createInitialUserState();
    this.save(fresh);
    return fresh;
  },
};

export function recordAttemptInState(
  prev: UserState,
  params: {
    question: Question;
    selectedIndex: number;
    isCorrect: boolean;
    xpEarned: number;
    isRevisionReview?: boolean;
    now?: Date;
  },
): UserState {
  const now = params.now ?? new Date();
  const todayKey = toLocalDateKey(now);

  // Streak update
  let nextStreak = prev.currentStreakDays;
  if (!prev.lastActiveDate) {
    nextStreak = 1;
  } else {
    const gap = diffCalendarDays(prev.lastActiveDate, todayKey);
    if (gap === 1) {
      nextStreak = prev.currentStreakDays + 1;
    } else if (gap > 1) {
      nextStreak = 1;
    } else {
      nextStreak = Math.max(1, prev.currentStreakDays);
    }
  }

  const nextXp = prev.xp + params.xpEarned;
  const attempt: AttemptRecord = {
    id: `att_${now.getTime()}_${Math.random().toString(36).slice(2, 8)}`,
    questionId: params.question.id,
    contentHash: params.question.contentHash,
    promptSummary: summarizePrompt(params.question.prompt),
    divisionId: params.question.divisionId,
    topic: params.question.topic,
    difficulty: params.question.difficulty,
    mode: params.question.mode,
    selectedIndex: params.selectedIndex,
    isCorrect: params.isCorrect,
    xpEarned: params.xpEarned,
    timestamp: now.toISOString(),
  };

  const prevDay = prev.activityByDate[todayKey] ?? {
    date: todayKey,
    questionsAnswered: 0,
    correctCount: 0,
    xpEarned: 0,
  };

  let nextQueue = prev.revisionQueue;
  const existingQueueItem = nextQueue[params.question.id];
  const shouldAdvanceSrs =
    Boolean(existingQueueItem) &&
    (Boolean(params.isRevisionReview) || isDueForRevision(existingQueueItem, now));

  if (shouldAdvanceSrs) {
    nextQueue = applyRevisionReviewResult(
      nextQueue,
      params.question.id,
      params.isCorrect,
      now,
    );
  } else if (!params.isCorrect) {
    nextQueue = upsertMistakeInQueue(nextQueue, params.question, now);
  }

  const nextCacheEntries = Object.entries({
    ...prev.questionBankCache,
    [params.question.id]: params.question,
  }).slice(-40);

  return {
    ...prev,
    updatedAt: now.toISOString(),
    xp: nextXp,
    level: calculateLevel(nextXp),
    currentStreakDays: nextStreak,
    longestStreakDays: Math.max(prev.longestStreakDays, nextStreak),
    lastActiveDate: todayKey,
    attempts: [attempt, ...prev.attempts].slice(0, 500),
    revisionQueue: nextQueue,
    questionBankCache: Object.fromEntries(nextCacheEntries),
    activityByDate: {
      ...prev.activityByDate,
      [todayKey]: {
        date: todayKey,
        questionsAnswered: prevDay.questionsAnswered + 1,
        correctCount: prevDay.correctCount + (params.isCorrect ? 1 : 0),
        xpEarned: prevDay.xpEarned + params.xpEarned,
      },
    },
  };
}

export function toggleBookmarkInState(
  prev: UserState,
  question: Question,
  now: Date = new Date(),
): UserState {
  return {
    ...prev,
    updatedAt: now.toISOString(),
    revisionQueue: toggleBookmarkInQueue(prev.revisionQueue, question, now),
    questionBankCache: {
      ...prev.questionBankCache,
      [question.id]: question,
    },
  };
}

export function removeRevisionItemInState(
  prev: UserState,
  questionId: string,
  now: Date = new Date(),
): UserState {
  const copy = { ...prev.revisionQueue };
  delete copy[questionId];
  return {
    ...prev,
    updatedAt: now.toISOString(),
    revisionQueue: copy,
  };
}

export function markDailyChallengeDoneInState(
  prev: UserState,
  now: Date = new Date(),
): UserState {
  return {
    ...prev,
    updatedAt: now.toISOString(),
    dailyChallengeCompletedDate: toLocalDateKey(now),
  };
}

export function saveAiReviewInState(
  prev: UserState,
  review: AiPerformanceReview,
  now: Date = new Date(),
): UserState {
  return {
    ...prev,
    updatedAt: now.toISOString(),
    latestAiReview: review,
  };
}

export function normalizeImportedState(raw: unknown): UserState | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<UserState>;
  if (typeof candidate.xp !== 'number' || !Array.isArray(candidate.attempts)) {
    return null;
  }
  return {
    ...createInitialUserState(),
    ...candidate,
    updatedAt: new Date().toISOString(),
    attempts: candidate.attempts,
    revisionQueue: candidate.revisionQueue ?? {},
    questionBankCache: candidate.questionBankCache ?? {},
    activityByDate: candidate.activityByDate ?? {},
  };
}
