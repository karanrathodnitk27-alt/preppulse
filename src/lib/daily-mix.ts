import { SEED_QUESTIONS } from '@/data/seed-questions';
import { Question, UserState } from '@/types';
import { computeTopicStats } from './scoring';
import { isDueForRevision } from './srs';

export interface DailyMixResult {
  questions: Question[];
  weakTopicsTargeted: string[];
  includesDueRevision: boolean;
  revisionQuestionId: string | null;
}

/**
 * Curates 5 weak-topic questions + 1 due revision question (or a bonus queued/seed question
 * if no revision question is due yet) so the Daily Mix is always ready to play.
 */
export function buildDailyMix(state: UserState, now: Date = new Date()): DailyMixResult {
  const topicStats = computeTopicStats(state.attempts);
  const seenHashes = new Set(state.attempts.map((a) => a.contentHash));

  // Prioritize topics with lowest accuracy (or unattempted topics to encourage breadth)
  const sortedTopics = [...topicStats].sort((a, b) => {
    if (a.attempted === 0 && b.attempted > 0) return 1;
    if (b.attempted === 0 && a.attempted > 0) return -1;
    if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
    return a.attempted - b.attempted;
  });

  const weakTopics = sortedTopics.slice(0, 6).map((t) => t.topic);

  // Pick 1 due revision question (or earliest queued question if none is strictly due yet)
  const queueItems = Object.values(state.revisionQueue);
  const dueItems = queueItems.filter((item) => isDueForRevision(item, now));
  const selectedRevision =
    dueItems[0] ??
    [...queueItems].sort(
      (a, b) =>
        new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime(),
    )[0] ??
    null;

  const revisionId = selectedRevision ? selectedRevision.question.id : null;
  const chosen: Question[] = [];
  const chosenIds = new Set<string>(revisionId ? [revisionId] : []);

  // Select 5 weak-topic questions from seed bank, preferring unseen questions
  const candidatePool = [
    ...SEED_QUESTIONS.filter((q) => weakTopics.includes(q.topic) && !seenHashes.has(q.contentHash)),
    ...SEED_QUESTIONS.filter((q) => weakTopics.includes(q.topic)),
    ...SEED_QUESTIONS.filter((q) => !seenHashes.has(q.contentHash)),
    ...SEED_QUESTIONS,
  ];

  const pickedDivisions = new Set<string>();
  for (const q of candidatePool) {
    if (chosen.length >= 5) break;
    if (chosenIds.has(q.id)) continue;
    // Encourage variety across divisions in first pass
    if (chosen.length < 4 && pickedDivisions.has(q.divisionId)) continue;
    chosen.push(q);
    chosenIds.add(q.id);
    pickedDivisions.add(q.divisionId);
  }

  // Fill any remaining slots up to 5 without division restriction
  if (chosen.length < 5) {
    for (const q of candidatePool) {
      if (chosen.length >= 5) break;
      if (chosenIds.has(q.id)) continue;
      chosen.push(q);
      chosenIds.add(q.id);
    }
  }

  const finalQuestions = selectedRevision
    ? [...chosen, selectedRevision.question]
    : [...chosen, ...SEED_QUESTIONS.filter((q) => !chosenIds.has(q.id)).slice(0, 1)];

  return {
    questions: finalQuestions,
    weakTopicsTargeted: Array.from(new Set(chosen.map((q) => q.topic))),
    includesDueRevision: Boolean(dueItems[0]),
    revisionQuestionId: dueItems[0]?.question.id ?? null,
  };
}
