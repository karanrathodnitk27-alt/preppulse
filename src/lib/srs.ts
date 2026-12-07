import { Question, RevisionInterval, RevisionItem } from '@/types';
import { addDays, toLocalDateKey } from './utils';

const INTERVAL_LADDER: RevisionInterval[] = [1, 3, 7, 14];

export function getNextInterval(current: RevisionInterval, isCorrect: boolean): RevisionInterval {
  if (!isCorrect) return 1;
  const idx = INTERVAL_LADDER.indexOf(current);
  if (idx === -1 || idx === INTERVAL_LADDER.length - 1) return 14;
  return INTERVAL_LADDER[idx + 1];
}

export function isDueForRevision(item: RevisionItem, now: Date = new Date()): boolean {
  const todayKey = toLocalDateKey(now);
  const dueKey = toLocalDateKey(new Date(item.nextReviewAt));
  return dueKey <= todayKey;
}

export function getDaysUntilDue(item: RevisionItem, now: Date = new Date()): number {
  const today = new Date(`${toLocalDateKey(now)}T00:00:00`);
  const due = new Date(`${toLocalDateKey(new Date(item.nextReviewAt))}T00:00:00`);
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function upsertMistakeInQueue(
  queue: Record<string, RevisionItem>,
  question: Question,
  now: Date = new Date(),
): Record<string, RevisionItem> {
  const existing = queue[question.id];
  const nextReview = addDays(now, 1).toISOString();
  const updated: RevisionItem = existing
    ? {
        ...existing,
        question,
        intervalDays: 1,
        nextReviewAt: nextReview,
        lastReviewedAt: now.toISOString(),
        mistakeCount: existing.mistakeCount + 1,
        consecutiveCorrect: 0,
        reason: existing.bookmarked ? 'both' : 'mistake',
      }
    : {
        question,
        intervalDays: 1,
        nextReviewAt: nextReview,
        lastReviewedAt: now.toISOString(),
        mistakeCount: 1,
        consecutiveCorrect: 0,
        bookmarked: false,
        reason: 'mistake',
      };

  return {
    ...queue,
    [question.id]: updated,
  };
}

export function toggleBookmarkInQueue(
  queue: Record<string, RevisionItem>,
  question: Question,
  now: Date = new Date(),
): Record<string, RevisionItem> {
  const existing = queue[question.id];
  if (!existing) {
    return {
      ...queue,
      [question.id]: {
        question,
        intervalDays: 1,
        nextReviewAt: addDays(now, 1).toISOString(),
        lastReviewedAt: now.toISOString(),
        mistakeCount: 0,
        consecutiveCorrect: 0,
        bookmarked: true,
        reason: 'bookmark',
      },
    };
  }

  const nextBookmarked = !existing.bookmarked;
  if (!nextBookmarked && existing.mistakeCount === 0) {
    const copy = { ...queue };
    delete copy[question.id];
    return copy;
  }

  return {
    ...queue,
    [question.id]: {
      ...existing,
      bookmarked: nextBookmarked,
      reason: nextBookmarked
        ? existing.mistakeCount > 0
          ? 'both'
          : 'bookmark'
        : 'mistake',
    },
  };
}

export function applyRevisionReviewResult(
  queue: Record<string, RevisionItem>,
  questionId: string,
  isCorrect: boolean,
  now: Date = new Date(),
): Record<string, RevisionItem> {
  const existing = queue[questionId];
  if (!existing) return queue;

  const nextInterval = getNextInterval(existing.intervalDays, isCorrect);
  const nextReview = addDays(now, nextInterval).toISOString();

  return {
    ...queue,
    [questionId]: {
      ...existing,
      intervalDays: nextInterval,
      nextReviewAt: nextReview,
      lastReviewedAt: now.toISOString(),
      mistakeCount: isCorrect ? existing.mistakeCount : existing.mistakeCount + 1,
      consecutiveCorrect: isCorrect ? existing.consecutiveCorrect + 1 : 0,
    },
  };
}
