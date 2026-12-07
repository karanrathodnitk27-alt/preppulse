import { DivisionId } from '@/types';

export interface DivisionMeta {
  id: DivisionId;
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
  borderAccent: string;
  groups?: Array<{
    label: string;
    topics: string[];
  }>;
  topics: string[];
}

export const DIVISIONS: DivisionMeta[] = [
  {
    id: 'web-fullstack',
    name: 'Web & Full Stack Development',
    shortName: 'Web & Full Stack',
    description:
      'Modern frontend frameworks, browser internals, Node.js backends, REST APIs, authentication, and system design fundamentals.',
    accentColor: '#6366f1', // indigo-500
    badgeBg: 'bg-indigo-500/15',
    badgeText: 'text-indigo-300',
    borderAccent: 'border-indigo-500/30',
    groups: [
      {
        label: 'Frontend',
        topics: ['HTML', 'CSS', 'JavaScript', 'React', 'Next.js'],
      },
      {
        label: 'Backend',
        topics: ['Node.js', 'Express', 'REST APIs', 'Auth', 'System Design Basics'],
      },
    ],
    topics: [
      'HTML',
      'CSS',
      'JavaScript',
      'React',
      'Next.js',
      'Node.js',
      'Express',
      'REST APIs',
      'Auth',
      'System Design Basics',
    ],
  },
  {
    id: 'cs-core',
    name: 'CS Core Concepts',
    shortName: 'CS Core',
    description:
      'Foundational computer science subjects tested heavily in technical rounds and core engineering interviews.',
    accentColor: '#10b981', // emerald-500
    badgeBg: 'bg-emerald-500/15',
    badgeText: 'text-emerald-300',
    borderAccent: 'border-emerald-500/30',
    topics: ['OOPS', 'DBMS', 'Operating Systems', 'Computer Networks', 'SDLC'],
  },
  {
    id: 'dsa',
    name: 'DSA',
    shortName: 'DSA',
    description:
      'Data structures, algorithms, complexity analysis, and OA-style code dry-run problems.',
    accentColor: '#f59e0b', // amber-500
    badgeBg: 'bg-amber-500/15',
    badgeText: 'text-amber-300',
    borderAccent: 'border-amber-500/30',
    topics: [
      'Arrays',
      'Strings',
      'Trees',
      'Graphs',
      'Dynamic Programming',
      'Time/Space Complexity',
    ],
  },
  {
    id: 'data-ai',
    name: 'Data & AI',
    shortName: 'Data & AI',
    description:
      'Statistical reasoning, Python data workflows, SQL querying, BI modeling, and machine/deep learning.',
    accentColor: '#06b6d4', // cyan-500
    badgeBg: 'bg-cyan-500/15',
    badgeText: 'text-cyan-300',
    borderAccent: 'border-cyan-500/30',
    topics: [
      'Statistics & Probability',
      'Python',
      'SQL',
      'Power BI',
      'Machine Learning',
      'Deep Learning',
    ],
  },
];

export const DIVISION_MAP: Record<DivisionId, DivisionMeta> = DIVISIONS.reduce(
  (acc, div) => {
    acc[div.id] = div;
    return acc;
  },
  {} as Record<DivisionId, DivisionMeta>,
);

export const ALL_TOPICS: Array<{ divisionId: DivisionId; topic: string }> = DIVISIONS.flatMap(
  (div) => div.topics.map((topic) => ({ divisionId: div.id, topic })),
);

export function getDivisionForTopic(topic: string): DivisionId {
  const canonical = canonicalizeTopic(topic);
  const found = DIVISIONS.find((d) =>
    d.topics.some((t) => t.toLowerCase() === canonical.toLowerCase()),
  );
  return found ? found.id : 'cs-core';
}

const TOPIC_ALIASES: Array<[RegExp, string]> = [
  [/\boop\b|\bobject[- ]oriented/i, 'OOPS'],
  [/\bdbms\b|\bdatabase|\bacid\b|\bnormali[sz]ation|\bb\+? ?tree/i, 'DBMS'],
  [/\boperating system|\bdeadlock|\bprocess|\bscheduling|\bvirtual memory/i, 'Operating Systems'],
  [/\bcomputer network|\btcp\b|\budp\b|\bhttp\b|\bdns\b|\bosi\b/i, 'Computer Networks'],
  [/\bsdlc\b|\bagile\b|\bscrum\b|\bwaterfall\b|\bci\/?cd/i, 'SDLC'],
  [/\bhtml/i, 'HTML'],
  [/\bcss\b|\bflexbox|\bgrid\b|\bspecificity/i, 'CSS'],
  [/\bjavascript|\bjs\b|\bevent loop|\bclosure|\bpromise/i, 'JavaScript'],
  [/\breact\b|\bhooks?\b|\bjsx\b|\breconciliation/i, 'React'],
  [/\bnext\.?js|\bapp router|\bserver component/i, 'Next.js'],
  [/\bnode\.?js|\blibuv/i, 'Node.js'],
  [/\bexpress/i, 'Express'],
  [/\brest\b|\bapi\b/i, 'REST APIs'],
  [/\bauth|\bjwt\b|\boauth|\bsession|\bcsrf|\bxss/i, 'Auth'],
  [/\bsystem design|\brate limit|\bload balanc|\bcaching|\bsharding/i, 'System Design Basics'],
  [/\barray|\bsliding window|\btwo pointer|\bkadane/i, 'Arrays'],
  [/\bstring|\bpalindrome|\banagram|\btrie/i, 'Strings'],
  [/\btree|\bbst\b|\btraversal|\blca\b|\bheap/i, 'Trees'],
  [/\bgraph|\bdijkstra|\bbfs\b|\bdfs\b|\btopological/i, 'Graphs'],
  [/\bdynamic programming|\bdp\b|\bknapsack|\bmemoization/i, 'Dynamic Programming'],
  [/\bcomplexity|\bbig[- ]o\b|\btime\/space/i, 'Time/Space Complexity'],
  [/\bstat|\bprobab|\bbayes|\bdistribution|\bvariance/i, 'Statistics & Probability'],
  [/\bpython|\bpandas|\bnumpy/i, 'Python'],
  [/\bsql\b|\bjoin|\bwindow function|\bselect\b/i, 'SQL'],
  [/\bpower ?bi|\bdax\b|\bstar schema/i, 'Power BI'],
  [/\bmachine learning|\bml\b|\bregression|\bclassification|\brandom forest/i, 'Machine Learning'],
  [/\bdeep learning|\bneural|\btransformer|\battention|\bcnn\b|\brnn\b/i, 'Deep Learning'],
];

export function canonicalizeTopic(
  rawTopic: string,
  fallbackDivision?: DivisionId | 'all',
): string {
  const trimmed = rawTopic.trim();
  const exact = ALL_TOPICS.find(
    (item) => item.topic.toLowerCase() === trimmed.toLowerCase(),
  );
  if (exact) return exact.topic;

  for (const [pattern, target] of TOPIC_ALIASES) {
    if (pattern.test(trimmed)) return target;
  }

  if (fallbackDivision && fallbackDivision !== 'all') {
    return DIVISION_MAP[fallbackDivision].topics[0];
  }
  return 'Arrays';
}
