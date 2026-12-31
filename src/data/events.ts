import type { FictionalEventTemplate } from '../types/market';

export const EVENT_TEMPLATES: FictionalEventTemplate[] = [
  // Technology
  {
    id: 'ev-tech-optical-breakthrough',
    title: 'Optical module efficiency milestone',
    summary: 'Fictional lab tests show lower power draw across next-generation rack chips.',
    explanation:
      'When a business demonstrates measurable efficiency gains, simulated customer demand rises because buyers can lower their own operating costs. Perceived value often moves upward ahead of actual revenue.',
    sentiment: 'positive',
    impact: 0.085,
    demandShift: 0.08,
    performanceShift: 0.06,
    scope: 'company',
    targetCompanyId: 'co-kestrel-photon',
    tags: ['Product launch', 'Efficiency'],
  },
  {
    id: 'ev-tech-wafer-shortage',
    title: 'Specialty glass wafer bottleneck',
    summary: 'A fictional supplier furnace outage slows shipments to technology hardware makers.',
    explanation:
      'Supply shortages limit how quickly a company can fulfill orders. Even when demand stays strong, delayed deliveries and higher input costs can pull simulated valuations downward.',
    sentiment: 'negative',
    impact: -0.075,
    demandShift: -0.02,
    performanceShift: -0.07,
    scope: 'industry',
    targetIndustry: 'Technology',
    tags: ['Supply shortage', 'Delay'],
  },
  {
    id: 'ev-tech-new-entrant',
    title: 'New cooperative software rival enters',
    summary: 'An independent fictional studio launches a competing scheduling notebook.',
    explanation:
      'Increased competition is a neutral-to-cautious market shift. It gives buyers more choice, which can slow a company’s growth pace unless it improves its product.',
    sentiment: 'neutral',
    impact: -0.025,
    demandShift: -0.04,
    performanceShift: 0.0,
    scope: 'company',
    targetCompanyId: 'co-sable-loom',
    tags: ['Competition', 'Industry shift'],
  },
  {
    id: 'ev-tech-demand-surge',
    title: 'Regional data hub expansion wave',
    summary: 'Three fictional townships approve new archival libraries requiring hardware and software.',
    explanation:
      'Broader industry demand lifts expectations for several companies in the same sector at once. Notice how hardware and software respond at different speeds.',
    sentiment: 'positive',
    impact: 0.068,
    demandShift: 0.07,
    performanceShift: 0.03,
    scope: 'industry',
    targetIndustry: 'Technology',
    tags: ['Demand increase', 'Expansion'],
  },

  // Energy
  {
    id: 'ev-energy-tidal-peak',
    title: 'Strong seasonal tidal output',
    summary: 'Fictional coastal stations beat output estimates with minimal turbine downtime.',
    explanation:
      'Steady operational execution builds confidence in a company’s earnings ability, nudging simulated valuation upward gradually.',
    sentiment: 'positive',
    impact: 0.055,
    demandShift: 0.03,
    performanceShift: 0.06,
    scope: 'company',
    targetCompanyId: 'co-helion-drift',
    tags: ['Efficiency', 'Performance'],
  },
  {
    id: 'ev-energy-blade-delay',
    title: 'Mountain pass assembly delay',
    summary: 'Early storms halt crane operations at a fictional inland wind ridge.',
    explanation:
      'Project delays push future income further out while fixed costs keep running. Markets tend to discount delayed projects quickly.',
    sentiment: 'negative',
    impact: -0.065,
    demandShift: -0.01,
    performanceShift: -0.06,
    scope: 'company',
    targetCompanyId: 'co-bramble-wind',
    tags: ['Production delay', 'Weather'],
  },
  {
    id: 'ev-energy-storage-shift',
    title: 'Regional grid shifts storage rules',
    summary: 'Fictional energy planners update battery reserve targets across all operators.',
    explanation:
      'Industry-wide rule updates reshape costs for everyone simultaneously. Some operators adapt faster than others, creating divergence inside the same sector.',
    sentiment: 'neutral',
    impact: 0.01,
    demandShift: 0.03,
    performanceShift: -0.01,
    scope: 'industry',
    targetIndustry: 'Energy',
    tags: ['Industry change', 'Policy'],
  },

  // Mobility
  {
    id: 'ev-mob-ridership-rise',
    title: 'Commuter loop ridership climbs',
    summary: 'Evening passenger counts rise 12% across fictional elevated rail stops.',
    explanation:
      'Higher utilization spreads fixed rail upkeep across more riders, improving simulated business performance.',
    sentiment: 'positive',
    impact: 0.058,
    demandShift: 0.06,
    performanceShift: 0.04,
    scope: 'company',
    targetCompanyId: 'co-marrow-rail',
    tags: ['Demand increase', 'Performance'],
  },
  {
    id: 'ev-mob-low-river',
    title: 'Dry season lowers inland river draft',
    summary: 'Automated fictional cargo barges carry lighter loads to clear shallow locks.',
    explanation:
      'External environmental limits reduce throughput temporarily. Businesses tied tightly to physical routes feel these shocks right away.',
    sentiment: 'negative',
    impact: -0.072,
    demandShift: -0.03,
    performanceShift: -0.06,
    scope: 'company',
    targetCompanyId: 'co-velox-freight',
    tags: ['Disruption', 'Logistics'],
  },

  // Healthcare
  {
    id: 'ev-health-clinic-rollout',
    title: 'New community clinic partnership',
    summary: 'Twenty fictional rural clinics adopt benchtop screening readers for daily checks.',
    explanation:
      'Expanding steady distribution channels boosts both near-term orders and long-term visibility for consumable cartridges.',
    sentiment: 'positive',
    impact: 0.048,
    demandShift: 0.05,
    performanceShift: 0.04,
    scope: 'company',
    targetCompanyId: 'co-linden-bio',
    tags: ['Expansion', 'Demand increase'],
  },
  {
    id: 'ev-health-brace-recall',
    title: 'Voluntary hinge batch recall',
    summary: 'A fictional rehabilitation maker pauses shipping one joint model to tighten tolerances.',
    explanation:
      'Product recalls raise immediate replacement expenses and temporarily shake customer trust, which lowers simulated unit value until quality checks resume.',
    sentiment: 'negative',
    impact: -0.088,
    demandShift: -0.06,
    performanceShift: -0.08,
    scope: 'company',
    targetCompanyId: 'co-tamsin-care',
    tags: ['Product recall', 'Quality'],
  },

  // Consumer Goods
  {
    id: 'ev-cons-packaging-costs',
    title: 'Glass-jar transport cost increase',
    summary: 'Higher regional freight rates raise packaging expenses for fictional pantry staples.',
    explanation:
      'When input costs climb faster than selling prices, profit margins narrow—even if customers keep purchasing the same quantity of goods.',
    sentiment: 'negative',
    impact: -0.042,
    demandShift: -0.01,
    performanceShift: -0.04,
    scope: 'company',
    targetCompanyId: 'co-merrin-pantry',
    tags: ['Operating costs', 'Margins'],
  },
  {
    id: 'ev-cons-steady-demand',
    title: 'Household refill habits hold steady',
    summary: 'Seasonal grocery orders remain balanced across outer fictional districts.',
    explanation:
      'A calm, expected round reminds learners that not every movement is dramatic. Stable demand often produces smaller fluctuations.',
    sentiment: 'neutral',
    impact: 0.015,
    demandShift: 0.02,
    performanceShift: 0.01,
    scope: 'industry',
    targetIndustry: 'Consumer Goods',
    tags: ['Stable demand', 'Consumer trends'],
  },

  // Manufacturing
  {
    id: 'ev-mfg-kiln-efficiency',
    title: 'Upgraded kiln reduces firing waste',
    summary: 'A fictional fabrication line cuts energy loss and defective tile batches.',
    explanation:
      'Operational efficiency allows the same factory to produce more usable units at lower cost, directly strengthening business performance.',
    sentiment: 'positive',
    impact: 0.062,
    demandShift: 0.02,
    performanceShift: 0.07,
    scope: 'company',
    targetCompanyId: 'co-pelagic-craft',
    tags: ['Efficiency', 'Performance'],
  },
  {
    id: 'ev-mfg-disruption',
    title: 'Port crane maintenance slows raw inputs',
    summary: 'Unscheduled crane repairs delay alloy and mineral shipments to fictional factories.',
    explanation:
      'Supply chain bottlenecks cascade: factories cannot finish orders on time, raising backlogs and weighing on short-term valuations.',
    sentiment: 'negative',
    impact: -0.095,
    demandShift: -0.02,
    performanceShift: -0.09,
    scope: 'industry',
    targetIndustry: 'Manufacturing',
    tags: ['Supply disruption', 'Production delay'],
  },

  // Agriculture
  {
    id: 'ev-agri-led-savings',
    title: 'New lighting cycle boosts indoor harvest',
    summary: 'Fictional vertical racks yield an extra harvest cycle with unchanged electricity use.',
    explanation:
      'Higher output from the same resources lifts efficiency and cushions food producers against seasonal cost swings.',
    sentiment: 'positive',
    impact: 0.056,
    demandShift: 0.04,
    performanceShift: 0.06,
    scope: 'company',
    targetCompanyId: 'co-verbena-grow',
    tags: ['Efficiency', 'Harvest'],
  },
  {
    id: 'ev-agri-cold-snap',
    title: 'Unseasonal cold raises heating bills',
    summary: 'Extended chilly nights push up climate-control expenses in fictional greenhouses.',
    explanation:
      'Operating costs can swing with outside weather even when indoor crops stay protected.',
    sentiment: 'negative',
    impact: -0.052,
    demandShift: 0.01,
    performanceShift: -0.05,
    scope: 'industry',
    targetIndustry: 'Agriculture',
    tags: ['Operating costs', 'Weather'],
  },

  // Infrastructure
  {
    id: 'ev-infra-civic-renewal',
    title: 'Multi-year water main retrofit approved',
    summary: 'Fictional districts schedule phased pipeline upgrades over the next decade.',
    explanation:
      'Long-term contracts provide predictable work, though the gains spread slowly over time rather than arriving all at once.',
    sentiment: 'positive',
    impact: 0.042,
    demandShift: 0.04,
    performanceShift: 0.03,
    scope: 'company',
    targetCompanyId: 'co-stonebridge-civic',
    tags: ['Expansion', 'Contracts'],
  },

  // Broad Market Events
  {
    id: 'ev-mkt-broad-downturn',
    title: 'Broad fictional confidence dip',
    summary: 'Several unrelated fictional districts delay equipment orders during an uncertain quarter.',
    explanation:
      'During broad downturns, many companies move lower at the same time—even healthy ones—because overall spending cools. Diversification helps soften single-company shock, though it rarely eliminates broad market swings.',
    sentiment: 'negative',
    impact: -0.062,
    demandShift: -0.06,
    performanceShift: -0.03,
    scope: 'market',
    tags: ['Market cycle', 'Downturn'],
  },
  {
    id: 'ev-mkt-recovery-wave',
    title: 'Gradual fictional demand recovery',
    summary: 'Order books across multiple sectors start stabilizing after earlier slowdowns.',
    explanation:
      'Recoveries are rarely instant or uniform. Some companies bounce back quickly as demand returns, while others need more rounds to repair operations.',
    sentiment: 'positive',
    impact: 0.052,
    demandShift: 0.05,
    performanceShift: 0.03,
    scope: 'market',
    tags: ['Recovery', 'Market cycle'],
  },
  {
    id: 'ev-mkt-consumer-shift',
    title: 'Changing fictional buyer preferences',
    summary: 'Surveyed households favor durable, repairable items over rapid upgrades.',
    explanation:
      'Shifts in preferences do not lift or drop every business equally: they create winners and laggards as demand migrates from one category to another.',
    sentiment: 'neutral',
    impact: 0.004,
    demandShift: 0.01,
    performanceShift: 0.0,
    scope: 'market',
    tags: ['Preferences', 'Neutral'],
  },
  {
    id: 'ev-mkt-stable-quarter',
    title: 'Balanced quarter across districts',
    summary: 'Shipping, power usage, and household orders remain near historical averages.',
    explanation:
      'Calm periods remind us that simulated markets are driven by quiet baseline drift and ordinary volatility—not only headline events.',
    sentiment: 'neutral',
    impact: 0.008,
    demandShift: 0.0,
    performanceShift: 0.01,
    scope: 'market',
    tags: ['Stable demand', 'Balanced'],
  },
];

export function findEventTemplateById(id: string): FictionalEventTemplate | undefined {
  return EVENT_TEMPLATES.find((item) => item.id === id);
}
