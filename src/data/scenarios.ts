import type { ScenarioDefinition } from '../types/market';

export const SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'sc-growing-industry',
    order: 1,
    title: 'The Growing Industry',
    subtitle: 'Demand rises rapidly inside one fictional sector',
    difficulty: 'Introductory',
    totalRounds: 6,
    seed: 14092,
    startingCredits: 50000,
    focusIndustries: ['Technology', 'Energy'],
    description:
      'Fictional townships are investing in new archival data hubs. Observe how rising demand affects hardware and software valuations—and what happens when a supply bottleneck briefly interrupts the rally.',
    learningGoal:
      'See how rising demand lifts valuations, and why even growing industries still face unexpected pauses.',
    scriptedEvents: [
      { round: 2, eventTemplateId: 'ev-tech-demand-surge' },
      { round: 3, eventTemplateId: 'ev-tech-optical-breakthrough' },
      { round: 4, eventTemplateId: 'ev-tech-wafer-shortage' },
      { round: 5, eventTemplateId: 'ev-tech-new-entrant' },
    ],
    reflectionPrompts: [
      'What affected your fictional portfolio the most during the demand surge and the shortage?',
      'Did the two technology companies react identically to the same industry event?',
      'What would you inspect before concentrating heavily in one growing sector?',
    ],
    industryBias: { Technology: 0.018, Energy: 0.006, 'Consumer Goods': 0.002 },
  },
  {
    id: 'sc-supply-disruption',
    order: 2,
    title: 'Supply Chain Disruption',
    subtitle: 'Operational bottlenecks ripple across fictional logistics',
    difficulty: 'Introductory',
    totalRounds: 6,
    seed: 28173,
    startingCredits: 50000,
    focusIndustries: ['Manufacturing', 'Mobility', 'Agriculture'],
    description:
      'A fictional coastal port closes two automated cranes for unscheduled repairs. Watch how delayed raw inputs affect manufacturers, freight operators, and unrelated defensive sectors differently.',
    learningGoal:
      'Understand how real-world-style operational delays affect costs, delivery times, and simulated value.',
    imageUrl: '/src/assets/images/scenario_supply_chain_1798717365366.jpg',
    scriptedEvents: [
      { round: 2, eventTemplateId: 'ev-mfg-disruption' },
      { round: 3, eventTemplateId: 'ev-mob-low-river' },
      { round: 4, eventTemplateId: 'ev-cons-packaging-costs' },
      { round: 5, eventTemplateId: 'ev-mfg-kiln-efficiency' },
    ],
    reflectionPrompts: [
      'Which fictional industries stayed calmer while manufacturing and freight slowed down?',
      'Did operational recovery happen in a single round, or did the effect linger?',
      'How can reviewing company value drivers help explain sudden drops?',
    ],
    industryBias: { Manufacturing: -0.012, Mobility: -0.008, Healthcare: 0.004, Infrastructure: 0.003 },
  },
  {
    id: 'sc-market-downturn',
    order: 3,
    title: 'The Market Downturn',
    subtitle: 'Broad uncertainty pushes multiple fictional sectors lower',
    difficulty: 'Intermediate',
    totalRounds: 7,
    seed: 39284,
    startingCredits: 50000,
    focusIndustries: ['Technology', 'Consumer Goods', 'Healthcare', 'Infrastructure'],
    description:
      'Spending cools across several fictional districts at once. Experience how broad downturns affect portfolio value, volatility, and decision-making under uncertainty—without knowing when the bottom arrives.',
    learningGoal:
      'Recognize the difference between a single-company issue and a broad market cycle downturn.',
    scriptedEvents: [
      { round: 2, eventTemplateId: 'ev-mkt-broad-downturn' },
      { round: 3, eventTemplateId: 'ev-energy-blade-delay' },
      { round: 4, eventTemplateId: 'ev-health-brace-recall' },
      { round: 5, eventTemplateId: 'ev-cons-steady-demand' },
      { round: 6, eventTemplateId: 'ev-mkt-consumer-shift' },
    ],
    reflectionPrompts: [
      'How did broad market declines feel compared with an isolated company event?',
      'What role did unallocated virtual SIM CREDITS play when values declined?',
      'Did you understand why lower-volatility sectors fell less sharply in this scenario?',
    ],
    industryBias: {
      Technology: -0.016,
      Energy: -0.01,
      Mobility: -0.012,
      Manufacturing: -0.011,
      Healthcare: -0.003,
      'Consumer Goods': -0.002,
      Infrastructure: -0.003,
    },
  },
  {
    id: 'sc-the-recovery',
    order: 4,
    title: 'The Recovery',
    subtitle: 'Rebuilding takes time and varies by business health',
    difficulty: 'Intermediate',
    totalRounds: 7,
    seed: 51829,
    startingCredits: 50000,
    focusIndustries: ['Mobility', 'Agriculture', 'Manufacturing', 'Technology'],
    description:
      'Following a slow fictional period, demand gradually returns. Discover why recovery rarely happens all at once and why businesses with stronger operations adapt sooner than others.',
    learningGoal:
      'Explore uneven recovery timelines and compare short-term noise with multi-round business performance.',
    scriptedEvents: [
      { round: 2, eventTemplateId: 'ev-mkt-stable-quarter' },
      { round: 3, eventTemplateId: 'ev-mkt-recovery-wave' },
      { round: 4, eventTemplateId: 'ev-mob-ridership-rise' },
      { round: 5, eventTemplateId: 'ev-agri-led-savings' },
      { round: 6, eventTemplateId: 'ev-infra-civic-renewal' },
    ],
    reflectionPrompts: [
      'Which fictional companies rebounded first, and which moved more gradually?',
      'What surprised you about pacing decisions over several rounds instead of reacting to one event?',
      'Why does past movement during a slowdown not guarantee how fast a rebound happens?',
    ],
    industryBias: { Mobility: 0.011, Agriculture: 0.009, Infrastructure: 0.007, Technology: 0.01 },
  },
  {
    id: 'sc-diversification-challenge',
    order: 5,
    title: 'The Diversification Challenge',
    subtitle: 'Balance concentration across fictional industries under mixed shocks',
    difficulty: 'Applied',
    totalRounds: 8,
    seed: 77412,
    startingCredits: 50000,
    focusIndustries: ['Technology', 'Healthcare', 'Consumer Goods', 'Energy', 'Infrastructure'],
    description:
      'Positive breakthroughs, recalls, supply shocks, and calm quarters hit different industries back-to-back. Experiment with spreading virtual allocations across unrelated fictional sectors to see how concentration changes volatility.',
    learningGoal:
      'Observe how portfolio concentration influences total swings when opposite events occur simultaneously.',
    scriptedEvents: [
      { round: 2, eventTemplateId: 'ev-tech-optical-breakthrough' },
      { round: 3, eventTemplateId: 'ev-health-brace-recall' },
      { round: 4, eventTemplateId: 'ev-mfg-disruption' },
      { round: 5, eventTemplateId: 'ev-energy-tidal-peak' },
      { round: 6, eventTemplateId: 'ev-agri-cold-snap' },
      { round: 7, eventTemplateId: 'ev-mkt-recovery-wave' },
    ],
    reflectionPrompts: [
      'How did holding multiple industries change the round-to-round swings in your portfolio?',
      'Did diversification remove every loss, or did it soften single-company shocks?',
      'What information would you investigate before adjusting allocations in a future scenario?',
    ],
    industryBias: {
      Technology: 0.006,
      Healthcare: 0.003,
      Energy: 0.007,
      Infrastructure: 0.004,
      Manufacturing: -0.005,
    },
  },
];

export function findScenarioById(id: string): ScenarioDefinition | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
