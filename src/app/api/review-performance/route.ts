import { Type } from '@google/genai';
import { NextResponse } from 'next/server';
import { generateStructuredJson } from '@/lib/gemini';
import { AiPerformanceReview, ReviewPerformanceRequest } from '@/types';

function buildFallbackReview(req: ReviewPerformanceRequest): AiPerformanceReview {
  const attemptedTopics = req.topicStats.filter((t) => t.attempted > 0);
  const sortedWeak = [...attemptedTopics].sort(
    (a, b) => a.accuracy - b.accuracy || a.weightedEfficiency - b.weightedEfficiency,
  );

  const weakSpots = sortedWeak.slice(0, 3);
  const untriedTopics = req.topicStats
    .filter((t) => t.attempted === 0)
    .slice(0, 3)
    .map((t) => t.topic);

  const overallReadinessSummary =
    req.totalAttempted === 0
      ? 'You are just getting started! Complete a 5-question Practice session or Daily Mix to establish your baseline across divisions.'
      : `Across ${req.totalAttempted} attempted questions, your overall accuracy is ${req.overallAccuracy}%. ${
          weakSpots.length > 0
            ? `Your biggest immediate ROI lies in strengthening ${weakSpots
                .map((w) => `${w.topic} (${w.accuracy}%)`)
                .join(', ')}.`
            : 'Keep expanding into untried topics to round out placement readiness.'
        }`;

  const weakAreas =
    weakSpots.length > 0
      ? weakSpots.map((w) => {
          const matchingMistake = req.recentMistakes.find(
            (m) => m.topic === w.topic,
          );
          return {
            topic: w.topic,
            diagnosis: `Currently at ${w.accuracy}% accuracy (${w.correct}/${w.attempted}) with ${w.weightedEfficiency}% difficulty-weighted efficiency (${w.tier}).`,
            focusAction: matchingMistake
              ? `Revisit takeaway: "${matchingMistake.keyTakeaway}" and drill 5 Medium OA/MCQ questions.`
              : `Run a targeted 5-question Medium practice set on ${w.topic} and clear due items in your Revision Queue.`,
          };
        })
      : [
          {
            topic: untriedTopics[0] ?? 'Arrays',
            diagnosis: 'No baseline attempts logged yet in core placement topics.',
            focusAction:
              'Complete one Easy/Medium Practice Arena set to calibrate your starting proficiency tier.',
          },
        ];

  const focusTopic1 = weakSpots[0]?.topic ?? 'Arrays';
  const focusTopic2 = weakSpots[1]?.topic ?? untriedTopics[0] ?? 'SQL';
  const focusTopic3 = weakSpots[2]?.topic ?? untriedTopics[1] ?? 'Operating Systems';

  return {
    generatedAt: new Date().toISOString(),
    overallReadinessSummary,
    weakAreas,
    threeDayPlan: [
      {
        day: 'Day 1',
        theme: `Patch Core Gaps in ${focusTopic1}`,
        tasks: [
          `Clear all due cards in your Revision Queue for ${focusTopic1}.`,
          `Complete 5 Medium MCQ + OA-style questions in ${focusTopic1}.`,
          'Write down the Key Takeaway for every missed question.',
        ],
      },
      {
        day: 'Day 2',
        theme: `Breadth & Timed Dry-Runs (${focusTopic2})`,
        tasks: [
          'Complete today’s 5+1 Daily Challenge mix without skipping explanations.',
          `Run a Medium/Hard session in ${focusTopic2} focusing on code/query tracing.`,
          'Bookmark any tricky conceptual nuance for spaced repetition.',
        ],
      },
      {
        day: 'Day 3',
        theme: `Mixed Placement Simulation & ${focusTopic3}`,
        tasks: [
          `Practice 5 Interview Concept questions in ${focusTopic3}.`,
          'Review your 1-day spaced repetition queue to lock in Day 1 mistakes.',
          'Check Analytics & Reviews to verify your weakest tier improved above 70%.',
        ],
      },
    ],
    source: 'fallback',
  };
}

export async function POST(request: Request) {
  let body: ReviewPerformanceRequest;
  try {
    body = (await request.json()) as ReviewPerformanceRequest;
  } catch {
    return NextResponse.json({ error: 'Invalid request JSON' }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(buildFallbackReview(body));
  }

  try {
    const attemptedSummary = body.topicStats
      .filter((t) => t.attempted > 0)
      .map(
        (t) =>
          `${t.topic} (${t.divisionId}): ${t.correct}/${t.attempted} = ${t.accuracy}% accuracy, ${t.weightedEfficiency}% weighted efficiency, tier=${t.tier}`,
      )
      .join('\n');

    const mistakesSummary = body.recentMistakes
      .slice(0, 10)
      .map(
        (m) =>
          `[${m.topic} | ${m.difficulty}] "${m.prompt.slice(0, 120)}" -> Takeaway: ${m.keyTakeaway}`,
      )
      .join('\n');

    const prompt = `You are a senior tech placement mentor reviewing a candidate's quiz analytics.
Overall Attempted: ${body.totalAttempted}
Overall Accuracy: ${body.overallAccuracy}%

Per-Topic Metrics:
${attemptedSummary || 'No attempts recorded yet.'}

Recent Missed Questions:
${mistakesSummary || 'No recent mistakes recorded.'}

Produce a concise, actionable performance review:
1. overallReadinessSummary (2-3 sentences evaluating placement readiness honestly).
2. weakAreas (2-4 specific weak or untested topics with diagnosis and concrete focusAction).
3. threeDayPlan (Day 1, Day 2, Day 3 with theme and 3 concrete tasks each).`;

    const { data: parsed } = await generateStructuredJson<
      Partial<AiPerformanceReview>
    >({
      apiKey,
      prompt,
      temperature: 0.5,
      schema: {
        type: Type.OBJECT,
        properties: {
          overallReadinessSummary: { type: Type.STRING },
          weakAreas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                diagnosis: { type: Type.STRING },
                focusAction: { type: Type.STRING },
              },
              required: ['topic', 'diagnosis', 'focusAction'],
            },
          },
          threeDayPlan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                theme: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['day', 'theme', 'tasks'],
            },
          },
        },
        required: ['overallReadinessSummary', 'weakAreas', 'threeDayPlan'],
      },
    });

    if (
      !parsed.overallReadinessSummary ||
      !Array.isArray(parsed.weakAreas) ||
      !Array.isArray(parsed.threeDayPlan)
    ) {
      return NextResponse.json(buildFallbackReview(body));
    }

    const review: AiPerformanceReview = {
      generatedAt: new Date().toISOString(),
      overallReadinessSummary: parsed.overallReadinessSummary,
      weakAreas: parsed.weakAreas,
      threeDayPlan: parsed.threeDayPlan,
      source: 'ai',
    };

    return NextResponse.json(review);
  } catch {
    return NextResponse.json(buildFallbackReview(body));
  }
}
