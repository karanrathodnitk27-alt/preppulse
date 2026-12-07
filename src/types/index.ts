export type DivisionId = 'web-fullstack' | 'cs-core' | 'dsa' | 'data-ai';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type QuestionMode = 'MCQ' | 'OA Style' | 'Interview Concept';

export type ProficiencyTier =
  | 'Beginner'
  | 'Mid / Intermediate'
  | 'Proficient'
  | 'Excellent';

export type CodeLanguage =
  | 'typescript'
  | 'javascript'
  | 'python'
  | 'sql'
  | 'cpp'
  | 'html'
  | 'css';

export interface CodeSnippet {
  language: CodeLanguage;
  code: string;
}

export interface QuestionExplanation {
  whyCorrect: string;
  whyWrongByOption: [string, string, string, string];
  keyTakeaway: string;
}

export interface Question {
  id: string;
  contentHash: string;
  divisionId: DivisionId;
  topic: string;
  difficulty: Difficulty;
  mode: QuestionMode;
  prompt: string;
  codeSnippet?: CodeSnippet;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: QuestionExplanation;
  source: 'ai' | 'seed';
}

export type RevisionInterval = 1 | 3 | 7 | 14;

export interface RevisionItem {
  question: Question;
  intervalDays: RevisionInterval;
  nextReviewAt: string;
  lastReviewedAt: string;
  mistakeCount: number;
  consecutiveCorrect: number;
  bookmarked: boolean;
  reason: 'mistake' | 'bookmark' | 'both';
}

export interface AttemptRecord {
  id: string;
  questionId: string;
  contentHash: string;
  promptSummary: string;
  divisionId: DivisionId;
  topic: string;
  difficulty: Difficulty;
  mode: QuestionMode;
  selectedIndex: number;
  isCorrect: boolean;
  xpEarned: number;
  timestamp: string;
}

export interface TopicStats {
  topic: string;
  divisionId: DivisionId;
  attempted: number;
  correct: number;
  accuracy: number;
  weightedEfficiency: number;
  tier: ProficiencyTier;
}

export interface DivisionStats {
  divisionId: DivisionId;
  name: string;
  shortName: string;
  attempted: number;
  correct: number;
  accuracy: number;
  weightedEfficiency: number;
  tier: ProficiencyTier;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  questionsAnswered: number;
  correctCount: number;
  xpEarned: number;
}

export interface AiPerformanceReview {
  generatedAt: string;
  overallReadinessSummary: string;
  weakAreas: Array<{
    topic: string;
    diagnosis: string;
    focusAction: string;
  }>;
  threeDayPlan: Array<{
    day: string;
    theme: string;
    tasks: string[];
  }>;
  source: 'ai' | 'fallback';
}

export interface UserState {
  updatedAt?: string;
  xp: number;
  level: number;
  currentStreakDays: number;
  longestStreakDays: number;
  lastActiveDate: string | null;
  dailyChallengeCompletedDate: string | null;
  attempts: AttemptRecord[];
  revisionQueue: Record<string, RevisionItem>;
  questionBankCache: Record<string, Question>;
  activityByDate: Record<string, DailyActivity>;
  latestAiReview: AiPerformanceReview | null;
}

export interface GenerateQuestionsRequest {
  divisionId: DivisionId | 'all';
  topic: string | 'all';
  difficulty: Difficulty;
  mode: QuestionMode;
  count: number;
  seenHashes: string[];
  seenSummaries: string[];
  weakTopics?: string[];
  untestedTopics?: string[];
  missedConcepts?: string[];
  focusWeakAreas?: boolean;
}

export interface GenerateQuestionsResponse {
  questions: Question[];
  source: 'ai' | 'seed';
  fallbackReason?: string;
}

export interface ReviewPerformanceRequest {
  topicStats: TopicStats[];
  recentMistakes: Array<{
    topic: string;
    divisionId: DivisionId;
    difficulty: Difficulty;
    prompt: string;
    keyTakeaway: string;
  }>;
  overallAccuracy: number;
  totalAttempted: number;
}
