import { cloneInitialCompanies } from '../data/companies';
import { EVENT_TEMPLATES, findEventTemplateById } from '../data/events';
import type {
  FictionalCompany,
  FictionalEventTemplate,
  FictionalIndustry,
  MarketCondition,
  MarketEventRecord,
  PricePoint,
  SimulationPeriod,
} from '../types/market';
import { createSeededRng, nextNormal, roundSeed } from './prng';

export const DEFAULT_STARTING_CREDITS = 50000;
export const DEFAULT_SIMULATION_SEED = 42071;
export const INITIAL_HISTORY_DAYS = 30;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeMarketCondition(companies: FictionalCompany[]): MarketCondition {
  if (companies.length === 0) return 'Balanced';
  let sumChange = 0;
  let sumAbsChange = 0;
  let rising = 0;
  for (const company of companies) {
    const latest = company.history[company.history.length - 1];
    const chg = latest ? latest.changePct : 0;
    sumChange += chg;
    sumAbsChange += Math.abs(chg);
    if (chg > 0.25) rising += 1;
  }
  const avgChange = sumChange / companies.length;
  const avgAbs = sumAbsChange / companies.length;

  if (avgAbs >= 4.2) return 'Volatile';
  if (avgChange >= 1.6 && rising >= Math.ceil(companies.length * 0.6)) return 'Expanding';
  if (avgChange <= -1.4) return 'Contracting';
  if (avgChange >= 0.6 && rising >= Math.ceil(companies.length * 0.5)) return 'Recovering';
  return 'Balanced';
}

export function applyEventToCompanies(
  companies: FictionalCompany[],
  template: FictionalEventTemplate,
  round: number,
  eventRecordId: string
): { companies: FictionalCompany[]; record: MarketEventRecord } {
  const affectedCompanyIds: string[] = [];

  const updated = companies.map((company) => {
    const isAffected =
      template.scope === 'market' ||
      (template.scope === 'industry' && company.industry === template.targetIndustry) ||
      (template.scope === 'company' && company.id === template.targetCompanyId);

    if (!isAffected) {
      return company;
    }

    affectedCompanyIds.push(company.id);

    // Market-wide events hit each company differently based on volatility sensitivity
    const sensitivity =
      template.scope === 'market'
        ? 0.65 + company.factors.volatility * 7
        : template.scope === 'industry'
          ? 0.8 + company.factors.volatility * 5
          : 1.0;

    return {
      ...company,
      factors: {
        ...company.factors,
        demand: clamp(company.factors.demand + template.demandShift * sensitivity * 0.5, 0.6, 1.4),
        businessPerformance: clamp(
          company.factors.businessPerformance + template.performanceShift * sensitivity * 0.5,
          0.6,
          1.4
        ),
        eventModifier: clamp(
          company.factors.eventModifier + template.impact * sensitivity,
          -0.22,
          0.22
        ),
      },
    };
  });

  const record: MarketEventRecord = {
    id: eventRecordId,
    templateId: template.id,
    round,
    title: template.title,
    summary: template.summary,
    explanation: template.explanation,
    sentiment: template.sentiment,
    scope: template.scope,
    affectedCompanyIds,
    affectedIndustry: template.targetIndustry,
    impactPct: round2(template.impact * 100),
  };

  return { companies: updated, record };
}

interface StepRoundOptions {
  seed: number;
  round: number;
  companies: FictionalCompany[];
  forcedEventTemplateId?: string;
  industryBias?: Partial<Record<FictionalIndustry, number>>;
  generateRandomEvent?: boolean;
}

/**
 * Advances the entire fictional market by one deterministic simulation round.
 * Combines: baseline growth, performance drift, demand pull, event modifier,
 * subtle sector wave, and bounded normal volatility.
 */
export function advanceMarketRound(options: StepRoundOptions): {
  companies: FictionalCompany[];
  events: MarketEventRecord[];
  marketCondition: MarketCondition;
} {
  const {
    seed,
    round,
    companies,
    forcedEventTemplateId,
    industryBias = {},
    generateRandomEvent = true,
  } = options;

  const rng = createSeededRng(roundSeed(seed, round, 17));
  let workingCompanies = companies.map((c) => ({
    ...c,
    factors: { ...c.factors },
    history: [...c.history],
  }));
  const newEvents: MarketEventRecord[] = [];
  const companyEventMap = new Map<string, string>();

  // 1. Apply scripted/forced event if present
  if (forcedEventTemplateId) {
    const template = findEventTemplateById(forcedEventTemplateId);
    if (template) {
      const eventId = `evt-r${round}-${template.id}`;
      const applied = applyEventToCompanies(workingCompanies, template, round, eventId);
      workingCompanies = applied.companies;
      newEvents.push(applied.record);
      for (const cid of applied.record.affectedCompanyIds) {
        companyEventMap.set(cid, eventId);
      }
    }
  } else if (generateRandomEvent) {
    // 2. Select 1 deterministic fictional event most rounds (78% chance)
    if (rng() < 0.78) {
      const idx = Math.floor(rng() * EVENT_TEMPLATES.length);
      const template = EVENT_TEMPLATES[idx];
      const eventId = `evt-r${round}-${template.id}`;
      const applied = applyEventToCompanies(workingCompanies, template, round, eventId);
      workingCompanies = applied.companies;
      newEvents.push(applied.record);
      for (const cid of applied.record.affectedCompanyIds) {
        companyEventMap.set(cid, eventId);
      }
    }
  }

  // 3. Sector-level cycle micro-waves ensure industries diverge smoothly
  const sectorWave = new Map<FictionalIndustry, number>();
  const industries: FictionalIndustry[] = [
    'Technology',
    'Energy',
    'Mobility',
    'Healthcare',
    'Consumer Goods',
    'Manufacturing',
    'Agriculture',
    'Infrastructure',
  ];
  for (const ind of industries) {
    const baseWave = nextNormal(rng) * 0.011;
    const bias = industryBias[ind] ?? 0;
    sectorWave.set(ind, baseWave + bias);
  }

  // 4. Update each company's simulated unit value from explicit factors
  const nextCompanies = workingCompanies.map((company) => {
    const f = company.factors;
    const demandPull = (f.demand - 1.0) * 0.08;
    const perfPull = (f.businessPerformance - 1.0) * 0.09;
    const noise = nextNormal(rng) * (f.volatility * 0.52);
    const wave = sectorWave.get(company.industry) ?? 0;

    // Controlled synthetic change combining all factors
    const rawDelta = f.growth + demandPull + perfPull + f.eventModifier * 0.62 + wave + noise;
    const clampedDelta = clamp(rawDelta, -0.14, 0.14);

    const floorValue = Math.max(5, company.baselineValue * 0.25);
    const ceilingValue = company.baselineValue * 4.0;
    const nextValue = round2(clamp(company.currentValue * (1 + clampedDelta), floorValue, ceilingValue));
    const actualChangePct =
      company.currentValue > 0 ? round2(((nextValue - company.currentValue) / company.currentValue) * 100) : 0;

    // Gradually revert extreme modifiers toward neutral so shocks feel organic
    const decayedEvent = Math.abs(f.eventModifier) < 0.002 ? 0 : f.eventModifier * 0.42;
    const relaxedDemand = 1 + (f.demand - 1) * 0.92;
    const relaxedPerf = 1 + (f.businessPerformance - 1) * 0.93;

    const point: PricePoint = {
      round,
      dayLabel: `Day ${round}`,
      value: nextValue,
      changePct: actualChangePct,
      eventId: companyEventMap.get(company.id),
    };

    return {
      ...company,
      currentValue: nextValue,
      factors: {
        ...f,
        demand: round2(clamp(relaxedDemand, 0.65, 1.35) * 100) / 100,
        businessPerformance: round2(clamp(relaxedPerf, 0.65, 1.35) * 100) / 100,
        eventModifier: round2(decayedEvent * 100) / 100,
      },
      history: [...company.history, point],
    };
  });

  return {
    companies: nextCompanies,
    events: newEvents,
    marketCondition: computeMarketCondition(nextCompanies),
  };
}

/**
 * Generates an initial seeded 30-day synthetic history so every chart opens
 * populated with coherent fictional price movements and baseline events.
 */
export function initializeMarket(seed: number = DEFAULT_SIMULATION_SEED): {
  companies: FictionalCompany[];
  events: MarketEventRecord[];
  round: number;
} {
  let companies = cloneInitialCompanies().map((company) => {
    const startVal = round2(company.baselineValue * 0.94);
    return {
      ...company,
      currentValue: startVal,
      history: [
        {
          round: -INITIAL_HISTORY_DAYS + 1,
          dayLabel: `H-${INITIAL_HISTORY_DAYS - 1}`,
          value: startVal,
          changePct: 0,
        },
      ],
    };
  });

  const collectedEvents: MarketEventRecord[] = [];
  for (let step = -INITIAL_HISTORY_DAYS + 2; step <= 0; step += 1) {
    const result = advanceMarketRound({
      seed,
      round: step,
      companies,
      generateRandomEvent: step > -10 && step % 3 === 0,
    });
    companies = result.companies;
    // Remap history day labels to clean simulation history labels prior to Day 1
    companies = companies.map((c) => {
      const updatedHistory = c.history.map((pt, idx) =>
        idx === c.history.length - 1
          ? {
              ...pt,
              dayLabel: step === 0 ? 'Day 1' : `Prior ${Math.abs(step)}d`,
              round: step === 0 ? 1 : step,
            }
          : pt
      );
      return { ...c, history: updatedHistory };
    });
    if (result.events.length > 0 && step >= -6) {
      collectedEvents.push(
        ...result.events.map((ev) => ({
          ...ev,
          round: Math.max(0, ev.round),
        }))
      );
    }
  }

  // Keep only the latest 4 prior events so the dashboard feels crisp on Day 1
  const recentSeedEvents = collectedEvents.slice(-4).reverse();

  return {
    companies,
    events: recentSeedEvents,
    round: 1,
  };
}

export function sliceHistoryByPeriod(
  history: PricePoint[],
  period: SimulationPeriod
): PricePoint[] {
  if (history.length <= 2) return history;
  switch (period) {
    case '1D':
      return history.slice(-4);
    case '1W':
      return history.slice(-8);
    case '1M':
      return history.slice(-30);
    case 'FULL':
    default:
      return history;
  }
}

export function computePeriodChangePct(points: PricePoint[]): number {
  if (points.length < 2) return 0;
  const first = points[0].value;
  const last = points[points.length - 1].value;
  if (first <= 0) return 0;
  return round2(((last - first) / first) * 100);
}

/**
 * Deterministically reconstructs full market history and events up to targetRound
 * from only a simulation seed and round number, keeping Firestore documents compact.
 */
export function replayMarketToRound(
  seed: number,
  targetRound: number
): {
  companies: FictionalCompany[];
  events: MarketEventRecord[];
  round: number;
} {
  const safeTarget = Math.max(1, Math.min(10000, Math.floor(targetRound)));
  let { companies, events } = initializeMarket(seed);
  if (safeTarget === 1) {
    return { companies, events, round: 1 };
  }

  for (let r = 2; r <= safeTarget; r += 1) {
    const stepped = advanceMarketRound({
      seed,
      round: r,
      companies,
    });
    companies = stepped.companies;
    events = [...stepped.events, ...events].slice(0, 60);
  }

  return { companies, events, round: safeTarget };
}

