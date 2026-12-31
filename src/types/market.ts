export type FictionalIndustry =
  | 'Technology'
  | 'Energy'
  | 'Mobility'
  | 'Healthcare'
  | 'Consumer Goods'
  | 'Manufacturing'
  | 'Agriculture'
  | 'Infrastructure';

export type VolatilityLevel = 'Low' | 'Moderate' | 'High';

export type EventSentiment = 'positive' | 'negative' | 'neutral';

export type MarketCondition = 'Expanding' | 'Balanced' | 'Volatile' | 'Contracting' | 'Recovering';

export type SimulationPeriod = '1D' | '1W' | '1M' | 'FULL';

export type AppRoute =
  | 'landing'
  | 'auth'
  | 'home'
  | 'explore'
  | 'company'
  | 'portfolio'
  | 'scenarios'
  | 'academy'
  | 'progress'
  | 'plans'
  | 'settings';

export interface PricePoint {
  round: number;
  dayLabel: string;
  value: number;
  changePct: number;
  eventId?: string;
}

export interface CompanyFactors {
  /** Long-term baseline drift factor per round (e.g. 0.004 = +0.4%) */
  growth: number;
  /** Magnitude of normal round-to-round fluctuations (e.g. 0.02 - 0.07) */
  volatility: number;
  /** Internal operational health score (0.6 to 1.4, baseline 1.0) */
  businessPerformance: number;
  /** Customer demand index (0.6 to 1.4, baseline 1.0) */
  demand: number;
  /** Active simulated event modifier decaying over rounds */
  eventModifier: number;
}

export interface FictionalCompany {
  /** Unique internal simulation identifier (never a real ticker) */
  id: string;
  /** Internal short code explicitly labeled as fictional ID */
  simCode: string;
  name: string;
  industry: FictionalIndustry;
  tagline: string;
  description: string;
  foundedYear: number;
  headquartersRegion: string;
  baselineValue: number;
  /** Total fictional units outstanding for simulated valuation display */
  simulatedUnitsOutstanding: number;
  volatilityLevel: VolatilityLevel;
  educationalNote: string;
  valueDrivers: string[];
  factors: CompanyFactors;
  currentValue: number;
  history: PricePoint[];
}

export interface FictionalEventTemplate {
  id: string;
  title: string;
  summary: string;
  explanation: string;
  sentiment: EventSentiment;
  /** Impact applied as a fractional event modifier (e.g. +0.08 or -0.09) */
  impact: number;
  /** Impact on company demand factor */
  demandShift: number;
  /** Impact on company performance factor */
  performanceShift: number;
  scope: 'company' | 'industry' | 'market';
  targetIndustry?: FictionalIndustry;
  targetCompanyId?: string;
  tags: string[];
}

export interface MarketEventRecord {
  id: string;
  templateId: string;
  round: number;
  title: string;
  summary: string;
  explanation: string;
  sentiment: EventSentiment;
  scope: 'company' | 'industry' | 'market';
  affectedCompanyIds: string[];
  affectedIndustry?: FictionalIndustry;
  impactPct: number;
}

export interface PortfolioHolding {
  companyId: string;
  units: number;
  averageUnitValue: number;
  totalAllocated: number;
}

export type TransactionAction = 'ADD' | 'REDUCE';

export interface VirtualTransaction {
  id: string;
  round: number;
  timestamp: string;
  companyId: string;
  companyName: string;
  simCode: string;
  action: TransactionAction;
  units: number;
  unitValue: number;
  totalCredits: number;
  balanceAfter: number;
  note?: string;
}

export interface ScenarioScriptEvent {
  round: number;
  eventTemplateId: string;
  headlineOverride?: string;
}

export interface ScenarioDefinition {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  difficulty: 'Introductory' | 'Intermediate' | 'Applied';
  totalRounds: number;
  seed: number;
  startingCredits: number;
  focusIndustries: FictionalIndustry[];
  description: string;
  learningGoal: string;
  imageUrl?: string;
  scriptedEvents: ScenarioScriptEvent[];
  reflectionPrompts: string[];
  industryBias: Partial<Record<FictionalIndustry, number>>;
}

export interface ScenarioSession {
  scenarioId: string;
  round: number;
  totalRounds: number;
  completed: boolean;
  credits: number;
  startingCredits: number;
  companies: FictionalCompany[];
  holdings: Record<string, PortfolioHolding>;
  transactions: VirtualTransaction[];
  events: MarketEventRecord[];
  reflectionNotes: Record<string, string>;
  startedAt: string;
  completedAt?: string;
}

export interface ScenarioCompletionRecord {
  scenarioId: string;
  completedAt: string;
  roundsPlayed: number;
  eventsReviewed: number;
  uniqueIndustriesHeld: number;
  maxIndustryConcentrationPct: number;
  simulatedReturnPct: number;
  reflectionAnsweredCount: number;
  learningScore: number;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type InteractiveDemoType =
  | 'supply-demand'
  | 'diversification'
  | 'market-cycle'
  | 'volatility-compare';

export interface LearningTopic {
  id: string;
  order: number;
  title: string;
  readTime: string;
  summary: string;
  body: string[];
  keyTakeaways: string[];
  neutralExample: string;
  demoType?: InteractiveDemoType;
  quiz: QuizQuestion[];
}

export interface ProgressionLevel {
  level: number;
  code: string;
  title: string;
  minPoints: number;
  description: string;
}

export interface LearningBadge {
  id: string;
  title: string;
  description: string;
  criteria: string;
  unlocked: boolean;
}

export type FontSizePreference = 'standard' | 'large';
export type DensityPreference = 'comfortable' | 'compact';

export interface GameSettings {
  soundEnabled: boolean;
  reducedMotion: boolean;
  fontSize: FontSizePreference;
  density: DensityPreference;
  theme: 'light' | 'dark';
}

export interface GameState {
  version: number;
  onboardingComplete: boolean;
  seed: number;
  round: number;
  virtualCredits: number;
  startingCredits: number;
  companies: FictionalCompany[];
  holdings: Record<string, PortfolioHolding>;
  transactions: VirtualTransaction[];
  events: MarketEventRecord[];
  watchlist: string[];
  reviewedEventIds: string[];
  completedLessons: string[];
  quizScores: Record<string, { correct: number; total: number }>;
  completedScenarios: Record<string, ScenarioCompletionRecord>;
  activeScenario: ScenarioSession | null;
  totalActionsCount: number;
  settings: GameSettings;
}

export interface PortfolioMetrics {
  virtualCredits: number;
  investedValue: number;
  totalValue: number;
  costBasis: number;
  simulatedChange: number;
  simulatedChangePct: number;
  overallChangeFromStart: number;
  overallChangeFromStartPct: number;
  companiesOwned: number;
  industriesOwned: number;
  industryBreakdown: Array<{
    industry: FictionalIndustry;
    value: number;
    sharePct: number;
    holdingCount: number;
  }>;
  maxIndustryConcentrationPct: number;
  topIndustry: FictionalIndustry | null;
  diversificationLabel: 'Unallocated' | 'Concentrated' | 'Moderate' | 'Broadly Spread';
}
