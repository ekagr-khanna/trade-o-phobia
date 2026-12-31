import type {
  GameState,
  LearningBadge,
  PortfolioMetrics,
  ProgressionLevel,
} from '../types/market';

export const PROGRESSION_LEVELS: ProgressionLevel[] = [
  {
    level: 1,
    code: '01',
    title: 'OBSERVER',
    minPoints: 0,
    description: 'Stepping inside the fictional economy and learning how values are displayed.',
  },
  {
    level: 2,
    code: '02',
    title: 'EXPLORER',
    minPoints: 120,
    description: 'Testing virtual allocations, reading fictional events, and completing early topics.',
  },
  {
    level: 3,
    code: '03',
    title: 'ANALYST',
    minPoints: 300,
    description: 'Interpreting multi-round scenarios, supply shifts, and sector differences.',
  },
  {
    level: 4,
    code: '04',
    title: 'STRATEGIST',
    minPoints: 550,
    description: 'Evaluating portfolio concentration, uncertainty, and broad market cycles.',
  },
  {
    level: 5,
    code: '05',
    title: 'MARKET SCHOLAR',
    minPoints: 850,
    description: 'Completed core literacy concepts, scenarios, and reflection reviews.',
  },
];

export interface ProgressionSummary {
  points: number;
  currentLevel: ProgressionLevel;
  nextLevel: ProgressionLevel | null;
  progressToNextPct: number;
  badges: LearningBadge[];
  unlockedBadgeCount: number;
}

export function calculateProgression(
  state: GameState,
  metrics: PortfolioMetrics
): ProgressionSummary {
  const scenariosCompleted = Object.keys(state.completedScenarios).length;
  const lessonsCompleted = state.completedLessons.length;
  const quizzesPassed = Object.values(state.quizScores).filter(
    (score) => score.total > 0 && score.correct === score.total
  ).length;
  const eventsReviewed = state.reviewedEventIds.length;

  // Points strictly reward learning, exploration, and reflection—never monetary gain.
  const points =
    (state.onboardingComplete ? 40 : 0) +
    Math.min(state.totalActionsCount, 10) * 15 +
    Math.min(eventsReviewed, 12) * 15 +
    lessonsCompleted * 45 +
    quizzesPassed * 35 +
    scenariosCompleted * 100;

  let currentLevel = PROGRESSION_LEVELS[0];
  for (const level of PROGRESSION_LEVELS) {
    if (points >= level.minPoints) {
      currentLevel = level;
    }
  }

  const nextLevel =
    PROGRESSION_LEVELS.find((level) => level.level === currentLevel.level + 1) ?? null;

  let progressToNextPct = 100;
  if (nextLevel) {
    const span = nextLevel.minPoints - currentLevel.minPoints;
    const earned = points - currentLevel.minPoints;
    progressToNextPct = span > 0 ? Math.min(100, Math.max(0, Math.round((earned / span) * 100))) : 100;
  }

  const badges: LearningBadge[] = [
    {
      id: 'badge-first-steps',
      title: 'First Simulation',
      description: 'Completed onboarding and entered the fictional market.',
      criteria: 'Finish the onboarding introduction',
      unlocked: state.onboardingComplete,
    },
    {
      id: 'badge-first-allocation',
      title: 'Hands-On Learner',
      description: 'Placed your first virtual allocation using SIM CREDITS.',
      criteria: 'Record at least 1 virtual action',
      unlocked: state.totalActionsCount >= 1,
    },
    {
      id: 'badge-event-reader',
      title: 'Cause & Effect Reader',
      description: 'Inspected explanations for fictional market events.',
      criteria: 'Review 3 simulated event explanations',
      unlocked: eventsReviewed >= 3,
    },
    {
      id: 'badge-broad-horizon',
      title: 'Multi-Sector Explorer',
      description: 'Explored holding fictional companies across unrelated industries.',
      criteria: 'Hold units in 3 or more fictional industries at once',
      unlocked: metrics.industriesOwned >= 3,
    },
    {
      id: 'badge-scenario-starter',
      title: 'Scenario Finisher',
      description: 'Completed a guided market scenario and reviewed your reflection.',
      criteria: 'Complete 1 scenario',
      unlocked: scenariosCompleted >= 1,
    },
    {
      id: 'badge-literacy-builder',
      title: 'Concept Builder',
      description: 'Completed half of the Learning Centre curriculum.',
      criteria: 'Finish 5 learning topics',
      unlocked: lessonsCompleted >= 5,
    },
    {
      id: 'badge-quiz-thinker',
      title: 'Critical Thinker',
      description: 'Demonstrated understanding on multiple neutral knowledge checks.',
      criteria: 'Answer 5 topic checks accurately',
      unlocked: quizzesPassed >= 5,
    },
    {
      id: 'badge-scenario-master',
      title: 'Cycle Navigator',
      description: 'Completed all five fictional market scenarios.',
      criteria: 'Complete all 5 scenarios',
      unlocked: scenariosCompleted >= 5,
    },
  ];

  return {
    points,
    currentLevel,
    nextLevel,
    progressToNextPct,
    badges,
    unlockedBadgeCount: badges.filter((b) => b.unlocked).length,
  };
}
