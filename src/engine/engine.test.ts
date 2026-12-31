import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_COMPANIES } from '../data/companies';
import { EVENT_TEMPLATES } from '../data/events';
import { SCENARIOS } from '../data/scenarios';
import {
  advanceMarketRound,
  computeMarketCondition,
  DEFAULT_STARTING_CREDITS,
  initializeMarket,
  sliceHistoryByPeriod,
} from './marketEngine';
import {
  computeMaxUnitsAffordable,
  computePortfolioMetrics,
  executeVirtualAction,
  validateVirtualAction,
} from './portfolioEngine';
import { calculateProgression } from './progressionEngine';
import { createFreshGameState } from '../utils/storage';

test('deterministic market engine produces identical results for the same seed', () => {
  const runA = initializeMarket(12345);
  const runB = initializeMarket(12345);

  assert.equal(runA.companies.length, runB.companies.length);
  for (let i = 0; i < runA.companies.length; i += 1) {
    assert.equal(runA.companies[i].currentValue, runB.companies[i].currentValue);
    assert.equal(runA.companies[i].history.length, runB.companies[i].history.length);
  }

  const nextA = advanceMarketRound({
    seed: 12345,
    round: 2,
    companies: runA.companies,
    forcedEventTemplateId: 'ev-tech-demand-surge',
  });
  const nextB = advanceMarketRound({
    seed: 12345,
    round: 2,
    companies: runB.companies,
    forcedEventTemplateId: 'ev-tech-demand-surge',
  });

  for (let i = 0; i < nextA.companies.length; i += 1) {
    assert.equal(nextA.companies[i].currentValue, nextB.companies[i].currentValue);
  }
});

test('simulated values stay within configured floor and ceiling bounds over 40 rounds', () => {
  let market = initializeMarket(9991);
  let companies = market.companies;
  for (let r = 2; r <= 41; r += 1) {
    const step = advanceMarketRound({ seed: 9991, round: r, companies });
    companies = step.companies;
    for (const co of companies) {
      assert.ok(Number.isFinite(co.currentValue), `${co.name} produced non-finite value`);
      assert.ok(co.currentValue >= Math.max(5, co.baselineValue * 0.25) - 0.01);
      assert.ok(co.currentValue <= co.baselineValue * 4.0 + 0.01);
    }
  }
});

test('not all companies move identically during a normal round', () => {
  const init = initializeMarket(42071);
  const step = advanceMarketRound({
    seed: 42071,
    round: 2,
    companies: init.companies,
    generateRandomEvent: false,
  });
  const changes = step.companies.map((c) => c.history[c.history.length - 1].changePct);
  const uniqueChanges = new Set(changes);
  assert.ok(uniqueChanges.size >= 6, 'Expected divergent company movements');
});

test('portfolio engine prevents negative balance and impossible unit quantities', () => {
  const init = initializeMarket(42071);
  const company = init.companies[0];

  const badZero = validateVirtualAction({
    action: 'ADD',
    rawUnits: 0,
    company,
    virtualCredits: DEFAULT_STARTING_CREDITS,
  });
  assert.equal(badZero.valid, false);

  const badDecimal = validateVirtualAction({
    action: 'ADD',
    rawUnits: 1.5,
    company,
    virtualCredits: DEFAULT_STARTING_CREDITS,
  });
  assert.equal(badDecimal.valid, false);

  const tooExpensive = executeVirtualAction({
    action: 'ADD',
    rawUnits: 50000,
    company,
    virtualCredits: DEFAULT_STARTING_CREDITS,
    holdings: {},
    round: 1,
    existingTxCount: 0,
  });
  assert.equal(tooExpensive.ok, false);
  assert.equal(tooExpensive.virtualCredits, DEFAULT_STARTING_CREDITS);

  const overReduce = executeVirtualAction({
    action: 'REDUCE',
    rawUnits: 5,
    company,
    virtualCredits: DEFAULT_STARTING_CREDITS,
    holdings: {},
    round: 1,
    existingTxCount: 0,
  });
  assert.equal(overReduce.ok, false);
});

test('adding and reducing virtual units calculates average value and balances accurately', () => {
  const init = initializeMarket(42071);
  const company = { ...init.companies[0], currentValue: 100 };

  const add1 = executeVirtualAction({
    action: 'ADD',
    rawUnits: 10,
    company,
    virtualCredits: 50000,
    holdings: {},
    round: 1,
    existingTxCount: 0,
  });
  assert.equal(add1.ok, true);
  assert.equal(add1.virtualCredits, 49000);
  assert.equal(add1.holdings[company.id].units, 10);
  assert.equal(add1.holdings[company.id].averageUnitValue, 100);

  const companyHigher = { ...company, currentValue: 120 };
  const add2 = executeVirtualAction({
    action: 'ADD',
    rawUnits: 10,
    company: companyHigher,
    virtualCredits: add1.virtualCredits,
    holdings: add1.holdings,
    round: 2,
    existingTxCount: 1,
  });
  assert.equal(add2.ok, true);
  assert.equal(add2.virtualCredits, 47800);
  assert.equal(add2.holdings[company.id].units, 20);
  assert.equal(add2.holdings[company.id].averageUnitValue, 110);

  const reduce1 = executeVirtualAction({
    action: 'REDUCE',
    rawUnits: 5,
    company: companyHigher,
    virtualCredits: add2.virtualCredits,
    holdings: add2.holdings,
    round: 3,
    existingTxCount: 2,
  });
  assert.equal(reduce1.ok, true);
  assert.equal(reduce1.virtualCredits, 48400);
  assert.equal(reduce1.holdings[company.id].units, 15);
  assert.equal(reduce1.holdings[company.id].averageUnitValue, 110);

  const maxAffordable = computeMaxUnitsAffordable(48400, 120);
  assert.equal(maxAffordable, 403);
});

test('industry breakdown sums accurately and detects concentration vs diversification', () => {
  const init = initializeMarket(42071);
  const tech = init.companies.find((c) => c.industry === 'Technology')!;
  const health = init.companies.find((c) => c.industry === 'Healthcare')!;
  const energy = init.companies.find((c) => c.industry === 'Energy')!;
  const infra = init.companies.find((c) => c.industry === 'Infrastructure')!;

  const holdings = {
    [tech.id]: { companyId: tech.id, units: 10, averageUnitValue: tech.currentValue, totalAllocated: tech.currentValue * 10 },
  };
  const concentrated = computePortfolioMetrics(40000, 50000, holdings, init.companies);
  assert.equal(concentrated.diversificationLabel, 'Concentrated');
  assert.equal(concentrated.maxIndustryConcentrationPct, 100);

  const balancedHoldings = {
    [tech.id]: { companyId: tech.id, units: 5, averageUnitValue: tech.currentValue, totalAllocated: tech.currentValue * 5 },
    [health.id]: { companyId: health.id, units: 5, averageUnitValue: health.currentValue, totalAllocated: health.currentValue * 5 },
    [energy.id]: { companyId: energy.id, units: 10, averageUnitValue: energy.currentValue, totalAllocated: energy.currentValue * 10 },
    [infra.id]: { companyId: infra.id, units: 6, averageUnitValue: infra.currentValue, totalAllocated: infra.currentValue * 6 },
  };
  const spread = computePortfolioMetrics(30000, 50000, balancedHoldings, init.companies);
  const pctSum = spread.industryBreakdown.reduce((acc, row) => acc + row.sharePct, 0);
  assert.ok(Math.abs(pctSum - 100) <= 0.05, `Expected ~100%, got ${pctSum}`);
  assert.equal(spread.industriesOwned, 4);
});

test('progression awards points for learning without tying level to monetary gain', () => {
  const state = createFreshGameState({ onboardingComplete: true });
  const metrics = computePortfolioMetrics(state.virtualCredits, state.startingCredits, state.holdings, state.companies);
  const initialProg = calculateProgression(state, metrics);
  assert.equal(initialProg.currentLevel.title, 'OBSERVER');

  const advancedState = {
    ...state,
    completedLessons: ['a', 'b', 'c', 'd', 'e'],
    quizScores: { a: { correct: 1, total: 1 }, b: { correct: 1, total: 1 }, c: { correct: 1, total: 1 } },
    reviewedEventIds: ['e1', 'e2', 'e3'],
    totalActionsCount: 4,
    completedScenarios: {
      'sc-growing-industry': {
        scenarioId: 'sc-growing-industry',
        completedAt: '2026-01-01T00:00:00.000Z',
        roundsPlayed: 6,
        eventsReviewed: 3,
        uniqueIndustriesHeld: 2,
        maxIndustryConcentrationPct: 60,
        simulatedReturnPct: -5,
        reflectionAnsweredCount: 3,
        learningScore: 84,
      },
    },
  };
  const laterProg = calculateProgression(advancedState, metrics);
  assert.ok(laterProg.points >= 300);
  assert.ok(laterProg.currentLevel.level >= 3);
});

test('compliance check: zero banned real company names, tickers, or exchange claims in dataset', () => {
  const banned = [
    'AAPL',
    'MSFT',
    'GOOGL',
    'AMZN',
    'TSLA',
    'NVDA',
    'RELIANCE',
    'TCS',
    'INFY',
    'HDFCBANK',
    'NASDAQ',
    'NYSE',
    'SEBI approved',
    'SEBI registered',
  ];
  const datasetBlob = JSON.stringify({
    companies: INITIAL_COMPANIES,
    events: EVENT_TEMPLATES,
    scenarios: SCENARIOS,
  }).toLowerCase();

  for (const token of banned) {
    assert.equal(
      datasetBlob.includes(token.toLowerCase()),
      false,
      `Found prohibited real-world reference "${token}" in fictional dataset`
    );
  }
  for (const co of INITIAL_COMPANIES) {
    assert.ok(co.simCode.startsWith('SYN-'), `Expected synthetic internal code prefix for ${co.name}`);
  }
  assert.ok(SCENARIOS.length === 5);
  assert.ok(sliceHistoryByPeriod(initializeMarket(1).companies[0].history, '1W').length <= 8);
  assert.ok(['Expanding', 'Balanced', 'Volatile', 'Contracting', 'Recovering'].includes(
    computeMarketCondition(initializeMarket(1).companies)
  ));
});
