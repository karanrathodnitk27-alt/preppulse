import { ALL_TOPICS, DIVISIONS } from '@/data/taxonomy';
import {
  AttemptRecord,
  Difficulty,
  DivisionStats,
  ProficiencyTier,
  TopicStats,
} from '@/types';

const DIFFICULTY_WEIGHT: Record<Difficulty, number> = {
  Easy: 1,
  Medium: 1.5,
  Hard: 2,
};

const BASE_XP: Record<Difficulty, number> = {
  Easy: 15,
  Medium: 25,
  Hard: 40,
};

export function calculateQuestionXp(
  difficulty: Difficulty,
  isCorrect: boolean,
  inSessionStreak: number,
): number {
  if (!isCorrect) return 5; // Small participation XP for reviewing explanations
  const streakBonus = Math.min(inSessionStreak * 5, 25);
  return BASE_XP[difficulty] + streakBonus;
}

export function calculateLevel(xp: number): number {
  return Math.max(1, Math.floor(xp / 250) + 1);
}

export function getXpProgressInLevel(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelThreshold: number;
  percent: number;
} {
  const level = calculateLevel(xp);
  const currentLevelXp = xp % 250;
  const nextLevelThreshold = 250;
  return {
    level,
    currentLevelXp,
    nextLevelThreshold,
    percent: Math.min(100, Math.round((currentLevelXp / nextLevelThreshold) * 100)),
  };
}

export function getProficiencyTier(percentage: number): ProficiencyTier {
  if (percentage >= 90) return 'Excellent';
  if (percentage >= 70) return 'Proficient';
  if (percentage >= 40) return 'Mid / Intermediate';
  return 'Beginner';
}

export function getTierDisplayLabel(tier: ProficiencyTier): string {
  return tier === 'Excellent' ? 'Excellent / Placement Ready' : tier;
}

export function computeTopicStats(attempts: AttemptRecord[]): TopicStats[] {
  const grouped = new Map<
    string,
    {
      divisionId: TopicStats['divisionId'];
      attempted: number;
      correct: number;
      weightedTotal: number;
      weightedCorrect: number;
    }
  >();

  for (const { divisionId, topic } of ALL_TOPICS) {
    grouped.set(topic, {
      divisionId,
      attempted: 0,
      correct: 0,
      weightedTotal: 0,
      weightedCorrect: 0,
    });
  }

  for (const attempt of attempts) {
    const existing = grouped.get(attempt.topic) ?? {
      divisionId: attempt.divisionId,
      attempted: 0,
      correct: 0,
      weightedTotal: 0,
      weightedCorrect: 0,
    };
    const w = DIFFICULTY_WEIGHT[attempt.difficulty];
    existing.attempted += 1;
    existing.weightedTotal += w;
    if (attempt.isCorrect) {
      existing.correct += 1;
      existing.weightedCorrect += w;
    }
    grouped.set(attempt.topic, existing);
  }

  const stats: TopicStats[] = [];
  for (const [topic, data] of grouped.entries()) {
    const accuracy =
      data.attempted > 0 ? Math.round((data.correct / data.attempted) * 100) : 0;
    const weightedEfficiency =
      data.weightedTotal > 0
        ? Math.round((data.weightedCorrect / data.weightedTotal) * 100)
        : 0;

    stats.push({
      topic,
      divisionId: data.divisionId,
      attempted: data.attempted,
      correct: data.correct,
      accuracy,
      weightedEfficiency,
      tier: getProficiencyTier(accuracy),
    });
  }

  return stats;
}

export function computeDivisionStats(attempts: AttemptRecord[]): DivisionStats[] {
  return DIVISIONS.map((div) => {
    const divAttempts = attempts.filter((a) => a.divisionId === div.id);
    const attempted = divAttempts.length;
    const correct = divAttempts.filter((a) => a.isCorrect).length;

    let weightedTotal = 0;
    let weightedCorrect = 0;
    for (const a of divAttempts) {
      const w = DIFFICULTY_WEIGHT[a.difficulty];
      weightedTotal += w;
      if (a.isCorrect) weightedCorrect += w;
    }

    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const weightedEfficiency =
      weightedTotal > 0 ? Math.round((weightedCorrect / weightedTotal) * 100) : 0;

    return {
      divisionId: div.id,
      name: div.name,
      shortName: div.shortName,
      attempted,
      correct,
      accuracy,
      weightedEfficiency,
      tier: getProficiencyTier(accuracy),
    };
  });
}

export function getWeakAndUntestedTopics(attempts: AttemptRecord[]): {
  weakTopics: string[];
  untestedTopics: string[];
} {
  const stats = computeTopicStats(attempts);
  const weakTopics = stats
    .filter((t) => t.attempted > 0 && t.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy || a.weightedEfficiency - b.weightedEfficiency)
    .map((t) => t.topic);

  const untestedTopics = stats
    .filter((t) => t.attempted === 0)
    .map((t) => t.topic);

  return { weakTopics, untestedTopics };
}
