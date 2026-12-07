import { Type } from '@google/genai';
import { NextResponse } from 'next/server';
import { SEED_QUESTIONS } from '@/data/seed-questions';
import {
  canonicalizeTopic,
  DIVISION_MAP,
  DIVISIONS,
  getDivisionForTopic,
} from '@/data/taxonomy';
import { formatGeminiError, generateStructuredJson } from '@/lib/gemini';
import { hashPrompt } from '@/lib/utils';
import {
  CodeLanguage,
  Difficulty,
  DivisionId,
  GenerateQuestionsRequest,
  Question,
  QuestionMode,
} from '@/types';

const ALLOWED_LANGUAGES = new Set<CodeLanguage>([
  'typescript',
  'javascript',
  'python',
  'sql',
  'cpp',
  'html',
  'css',
]);

const ANGLE_POOL = [
  'subtle edge cases, boundary inputs, and unexpected failure modes',
  'practical production debugging and tracing real-world code/query behavior',
  'comparing tradeoffs between two closely related algorithms, patterns, or architectures',
  'internal mechanics under the hood rather than surface-level definitions',
  'time/space complexity traps and performance bottlenecks at scale',
  'security, concurrency, or consistency corner cases tested in top tech OAs',
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const STOP_WORDS = new Set([
  'what', 'which', 'when', 'where', 'following', 'that', 'this', 'with', 'from',
  'your', 'into', 'about', 'does', 'will', 'have', 'been', 'being', 'between',
  'most', 'best', 'correct', 'output', 'code', 'snippet', 'below', 'true',
  'false', 'used', 'using', 'would', 'could', 'should', 'than', 'then',
]);

function significantTokens(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  return new Set(words);
}

function isTooSimilar(prompt: string, seenSummaries: string[]): boolean {
  const candidateTokens = significantTokens(prompt);
  if (candidateTokens.size < 4) return false;

  for (const summary of seenSummaries) {
    const seenTokens = significantTokens(summary);
    if (seenTokens.size < 4) continue;
    let overlap = 0;
    for (const tok of candidateTokens) {
      if (seenTokens.has(tok)) overlap++;
    }
    const minSize = Math.min(candidateTokens.size, seenTokens.size);
    if (overlap / minSize >= 0.65) {
      return true;
    }
  }
  return false;
}

function selectSeedFallback(req: GenerateQuestionsRequest): Question[] {
  const seenSet = new Set(req.seenHashes ?? []);
  const weakSet = new Set((req.weakTopics ?? []).map((t) => t.toLowerCase()));
  const targetCount = Math.min(Math.max(req.count || 5, 1), 10);

  const matchesDivision = (q: Question) =>
    req.divisionId === 'all' || q.divisionId === req.divisionId;
  const matchesTopic = (q: Question) =>
    req.topic === 'all' || q.topic.toLowerCase() === req.topic.toLowerCase();
  const isWeakTopic = (q: Question) => weakSet.has(q.topic.toLowerCase());
  const matchesDifficulty = (q: Question) => q.difficulty === req.difficulty;
  const matchesMode = (q: Question) => q.mode === req.mode;

  const tiers: Array<(q: Question) => boolean> = [
    (q) =>
      !seenSet.has(q.contentHash) &&
      matchesDivision(q) &&
      matchesTopic(q) &&
      (req.focusWeakAreas && weakSet.size > 0 ? isWeakTopic(q) : true) &&
      matchesDifficulty(q) &&
      matchesMode(q),
    (q) =>
      !seenSet.has(q.contentHash) &&
      matchesDivision(q) &&
      matchesTopic(q),
    (q) =>
      !seenSet.has(q.contentHash) &&
      matchesDivision(q) &&
      isWeakTopic(q),
    (q) => !seenSet.has(q.contentHash) && matchesDivision(q),
    (q) => !seenSet.has(q.contentHash),
    (q) => matchesDivision(q) && matchesTopic(q),
    (q) => matchesDivision(q),
    () => true,
  ];

  const picked: Question[] = [];
  const pickedIds = new Set<string>();

  for (const predicate of tiers) {
    if (picked.length >= targetCount) break;
    const candidates = shuffle(SEED_QUESTIONS.filter(predicate));
    for (const q of candidates) {
      if (picked.length >= targetCount) break;
      if (pickedIds.has(q.id)) continue;
      picked.push(q);
      pickedIds.add(q.id);
    }
  }

  return picked;
}

interface RawAiQuestion {
  topic?: string;
  divisionId?: string;
  prompt?: string;
  codeSnippet?: {
    language?: string;
    code?: string;
  } | null;
  options?: string[];
  correctIndex?: number;
  whyCorrect?: string;
  whyWrongByOption?: string[];
  keyTakeaway?: string;
}

function normalizeAiQuestion(
  raw: RawAiQuestion,
  requestedDivision: DivisionId | 'all',
  fallbackTopic: string,
  fallbackDifficulty: Difficulty,
  fallbackMode: QuestionMode,
  idx: number,
): Question | null {
  if (!raw.prompt || !Array.isArray(raw.options) || raw.options.length < 4) {
    return null;
  }

  const options: [string, string, string, string] = [
    String(raw.options[0] ?? '').trim(),
    String(raw.options[1] ?? '').trim(),
    String(raw.options[2] ?? '').trim(),
    String(raw.options[3] ?? '').trim(),
  ];
  if (options.some((o) => !o)) return null;

  const correctIndex =
    typeof raw.correctIndex === 'number' &&
    raw.correctIndex >= 0 &&
    raw.correctIndex <= 3
      ? Math.floor(raw.correctIndex)
      : 0;

  const rawTopic = raw.topic?.trim() || fallbackTopic;
  const topic = canonicalizeTopic(rawTopic, requestedDivision);
  const inferredDivision = getDivisionForTopic(topic);
  const divisionId: DivisionId =
    requestedDivision !== 'all'
      ? requestedDivision
      : raw.divisionId && raw.divisionId in DIVISION_MAP
        ? (raw.divisionId as DivisionId)
        : inferredDivision;

  const whyWrongArr = Array.isArray(raw.whyWrongByOption)
    ? raw.whyWrongByOption
    : [];
  const whyWrongByOption: [string, string, string, string] = [
    String(whyWrongArr[0] || (correctIndex === 0 ? raw.whyCorrect : 'Incorrect option.')),
    String(whyWrongArr[1] || (correctIndex === 1 ? raw.whyCorrect : 'Incorrect option.')),
    String(whyWrongArr[2] || (correctIndex === 2 ? raw.whyCorrect : 'Incorrect option.')),
    String(whyWrongArr[3] || (correctIndex === 3 ? raw.whyCorrect : 'Incorrect option.')),
  ];

  let codeSnippet: Question['codeSnippet'] | undefined;
  if (raw.codeSnippet?.code?.trim()) {
    const lang = (raw.codeSnippet.language?.toLowerCase() ?? 'javascript') as CodeLanguage;
    codeSnippet = {
      language: ALLOWED_LANGUAGES.has(lang) ? lang : 'javascript',
      code: raw.codeSnippet.code.trim(),
    };
  }

  const prompt = raw.prompt.trim();
  const contentHash = hashPrompt(prompt);

  return {
    id: `ai_${Date.now()}_${idx}_${contentHash.slice(0, 6)}`,
    contentHash,
    divisionId,
    topic,
    difficulty: fallbackDifficulty,
    mode: fallbackMode,
    prompt,
    codeSnippet,
    options,
    correctIndex,
    explanation: {
      whyCorrect:
        raw.whyCorrect?.trim() ||
        'This option accurately satisfies the underlying concept and constraints.',
      whyWrongByOption,
      keyTakeaway:
        raw.keyTakeaway?.trim() ||
        'Focus on the core invariant or complexity tradeoff behind this pattern.',
    },
    source: 'ai',
  };
}

export async function POST(request: Request) {
  let body: GenerateQuestionsRequest;
  try {
    body = (await request.json()) as GenerateQuestionsRequest;
  } catch {
    return NextResponse.json({ error: 'Invalid request JSON' }, { status: 400 });
  }

  const count = Math.min(Math.max(Number(body.count) || 5, 1), 10);
  const difficulty: Difficulty = body.difficulty || 'Medium';
  const mode: QuestionMode = body.mode || 'MCQ';
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    const questions = selectSeedFallback(body);
    return NextResponse.json({
      questions,
      source: 'seed',
      fallbackReason: 'GEMINI_API_KEY is not configured. Serving curated seed bank.',
    });
  }

  try {
    const targetDivisionMeta =
      body.divisionId !== 'all' ? DIVISION_MAP[body.divisionId] : null;
    const divisionLabel = targetDivisionMeta
      ? targetDivisionMeta.name
      : 'All Tech Placement Divisions (Web & Full Stack, CS Core, DSA, Data & AI)';

    const allowedTopics = targetDivisionMeta
      ? targetDivisionMeta.topics
      : DIVISIONS.flatMap((d) => d.topics);

    const allowedSet = new Set(allowedTopics);
    const relevantWeak = (body.weakTopics ?? []).filter((t) => allowedSet.has(t));
    const relevantUntested = shuffle(
      (body.untestedTopics ?? []).filter((t) => allowedSet.has(t)),
    ).slice(0, 5);

    let topicInstruction: string;
    if (body.topic && body.topic !== 'all') {
      topicInstruction = `Strictly focus on the sub-topic: "${body.topic}", exploring fresh sub-concepts and angles within it.`;
    } else if (body.focusWeakAreas && (relevantWeak.length > 0 || relevantUntested.length > 0)) {
      const priorityList = [...relevantWeak, ...relevantUntested];
      topicInstruction = `Prioritize the candidate's weak & untested areas (~70% from: ${priorityList.join(', ')}) and mix ~30% fresh concepts from other allowed topics (${allowedTopics.join(', ')}).`;
    } else {
      topicInstruction = `Explore diverse sub-topics from: ${shuffle(allowedTopics).slice(0, 10).join(', ')}.`;
    }

    const seenList = (body.seenSummaries ?? []).slice(0, 60);
    const avoidClause =
      seenList.length > 0
        ? `\nCRITICAL ANTI-REPEAT RULE: Do NOT repeat, copy, or closely paraphrase any of these previously seen questions or exact scenarios:\n- ${seenList.join('\n- ')}`
        : '';

    const missedClause =
      body.missedConcepts && body.missedConcepts.length > 0
        ? `\nCandidate's recent weak concepts (test related skills from NEW angles, NOT identical wording):\n- ${body.missedConcepts.slice(0, 8).join('\n- ')}`
        : '';

    const randomAngles = shuffle(ANGLE_POOL).slice(0, 2).join(' AND ');
    const modeGuidance =
      mode === 'OA Style'
        ? 'Format as Online Assessment (OA) style questions with concrete code dry-runs, edge-case tracing, complexity traps, or SQL/Python output snippets.'
        : mode === 'Interview Concept'
          ? 'Format as technical interview conceptual deep-dive questions testing tradeoffs, internals, failure modes, and architectural reasoning.'
          : 'Format as crisp, high-signal technical placement MCQs with plausible distractors.';

    const requestCount = Math.min(count + 2, 10); // Request small buffer in case similarity filter drops one

    const prompt = `Generate ${requestCount} completely original, non-cliche placement-grade technical questions.
Diversity Seed: ${Date.now()}-${Math.floor(Math.random() * 10000)}
Question Angles to Emphasize: ${randomAngles}.
Division: ${divisionLabel}
${topicInstruction}
Difficulty: ${difficulty}
Question Mode: ${mode} (${modeGuidance})
${missedClause}
${avoidClause}

Requirements:
- Avoid textbook clichés unless twisted into a fresh scenario; vary concepts across every question in this batch.
- Each question must have exactly 4 distinct options and 1 unambiguously correct answer (correctIndex 0..3).
- Set "topic" to an exact match from: ${allowedTopics.join(', ')}.
- Use divisionId from: "web-fullstack", "cs-core", "dsa", "data-ai".
- Include a concise, valid codeSnippet (with language from typescript, javascript, python, sql, cpp, html, css) whenever the question involves code tracing, SQL, DSA dry runs, or Web Dev snippets; omit codeSnippet when purely conceptual.
- Provide whyCorrect, whyWrongByOption (exactly 4 explanations matching each option index), and a crisp 1-sentence keyTakeaway.`;

    const { data: parsed } = await generateStructuredJson<{
      questions?: RawAiQuestion[];
    }>({
      apiKey,
      prompt,
      temperature: 0.95,
      schema: {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                divisionId: { type: Type.STRING },
                prompt: { type: Type.STRING },
                codeSnippet: {
                  type: Type.OBJECT,
                  nullable: true,
                  properties: {
                    language: { type: Type.STRING },
                    code: { type: Type.STRING },
                  },
                },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                whyCorrect: { type: Type.STRING },
                whyWrongByOption: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                keyTakeaway: { type: Type.STRING },
              },
              required: [
                'topic',
                'prompt',
                'options',
                'correctIndex',
                'whyCorrect',
                'whyWrongByOption',
                'keyTakeaway',
              ],
            },
          },
        },
        required: ['questions'],
      },
    });

    const seenHashSet = new Set(body.seenHashes ?? []);
    const batchSeenPrompts = [...seenList];
    const defaultTopic =
      body.topic !== 'all' ? body.topic : allowedTopics[0] || 'OOPS';

    const generated: Question[] = [];
    for (let i = 0; i < (parsed.questions ?? []).length; i++) {
      const normalized = normalizeAiQuestion(
        parsed.questions![i],
        body.divisionId,
        defaultTopic,
        difficulty,
        mode,
        i,
      );
      if (!normalized) continue;
      if (seenHashSet.has(normalized.contentHash)) continue;
      if (isTooSimilar(normalized.prompt, batchSeenPrompts)) continue;

      seenHashSet.add(normalized.contentHash);
      batchSeenPrompts.push(normalized.prompt);
      generated.push(normalized);
      if (generated.length >= count) break;
    }

    if (generated.length === 0) {
      const fallback = selectSeedFallback(body);
      return NextResponse.json({
        questions: fallback,
        source: 'seed',
        fallbackReason: 'AI batch matched existing questions; served fresh seed fallback.',
      });
    }

    return NextResponse.json({
      questions: generated,
      source: 'ai',
    });
  } catch (err) {
    const fallback = selectSeedFallback(body);
    return NextResponse.json({
      questions: fallback,
      source: 'seed',
      fallbackReason: `Gemini API fallback: ${formatGeminiError(err)}`,
    });
  }
}
