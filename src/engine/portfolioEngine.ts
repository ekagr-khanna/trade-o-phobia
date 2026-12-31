import type {
  FictionalCompany,
  FictionalIndustry,
  PortfolioHolding,
  PortfolioMetrics,
  TransactionAction,
  VirtualTransaction,
} from '../types/market';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export interface ActionValidationResult {
  valid: boolean;
  error?: string;
  units: number;
  unitValue: number;
  totalCredits: number;
}

export function validateVirtualAction(params: {
  action: TransactionAction;
  rawUnits: number;
  company: FictionalCompany;
  virtualCredits: number;
  holding?: PortfolioHolding;
}): ActionValidationResult {
  const { action, rawUnits, company, virtualCredits, holding } = params;

  if (!Number.isFinite(rawUnits) || rawUnits <= 0) {
    return {
      valid: false,
      error: 'Enter a whole number of virtual units greater than zero.',
      units: 0,
      unitValue: company.currentValue,
      totalCredits: 0,
    };
  }

  if (!Number.isInteger(rawUnits)) {
    return {
      valid: false,
      error: 'Virtual units must be a whole number.',
      units: 0,
      unitValue: company.currentValue,
      totalCredits: 0,
    };
  }

  if (rawUnits > 100000) {
    return {
      valid: false,
      error: 'Quantity exceeds the per-action simulation limit of 100,000 units.',
      units: 0,
      unitValue: company.currentValue,
      totalCredits: 0,
    };
  }

  const unitValue = round2(company.currentValue);
  if (unitValue <= 0 || !Number.isFinite(unitValue)) {
    return {
      valid: false,
      error: 'Invalid simulated unit value.',
      units: 0,
      unitValue: 0,
      totalCredits: 0,
    };
  }

  const totalCredits = round2(rawUnits * unitValue);

  if (action === 'ADD') {
    if (totalCredits > round2(virtualCredits) + 0.001) {
      return {
        valid: false,
        error: `Insufficient virtual balance. You need ${totalCredits.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} SIM CREDITS.`,
        units: rawUnits,
        unitValue,
        totalCredits,
      };
    }
  } else {
    const ownedUnits = holding?.units ?? 0;
    if (rawUnits > ownedUnits) {
      return {
        valid: false,
        error: `You only hold ${ownedUnits} virtual unit${ownedUnits === 1 ? '' : 's'} in this fictional company.`,
        units: rawUnits,
        unitValue,
        totalCredits,
      };
    }
  }

  return {
    valid: true,
    units: rawUnits,
    unitValue,
    totalCredits,
  };
}

export interface ExecuteActionResult {
  ok: boolean;
  error?: string;
  virtualCredits: number;
  holdings: Record<string, PortfolioHolding>;
  transaction?: VirtualTransaction;
}

export function executeVirtualAction(params: {
  action: TransactionAction;
  rawUnits: number;
  company: FictionalCompany;
  virtualCredits: number;
  holdings: Record<string, PortfolioHolding>;
  round: number;
  existingTxCount: number;
}): ExecuteActionResult {
  const { action, rawUnits, company, virtualCredits, holdings, round, existingTxCount } = params;
  const currentHolding = holdings[company.id];

  const check = validateVirtualAction({
    action,
    rawUnits,
    company,
    virtualCredits,
    holding: currentHolding,
  });

  if (!check.valid) {
    return {
      ok: false,
      error: check.error,
      virtualCredits,
      holdings,
    };
  }

  const nextHoldings = { ...holdings };
  let nextCredits = virtualCredits;

  if (action === 'ADD') {
    nextCredits = Math.max(0, round2(virtualCredits - check.totalCredits));
    const prevUnits = currentHolding?.units ?? 0;
    const prevCost = currentHolding?.totalAllocated ?? 0;
    const nextUnits = prevUnits + check.units;
    const nextCost = round2(prevCost + check.totalCredits);

    nextHoldings[company.id] = {
      companyId: company.id,
      units: nextUnits,
      totalAllocated: nextCost,
      averageUnitValue: round2(nextCost / nextUnits),
    };
  } else {
    const prevUnits = currentHolding!.units;
    const avgCost = currentHolding!.averageUnitValue;
    const nextUnits = prevUnits - check.units;
    nextCredits = round2(virtualCredits + check.totalCredits);

    if (nextUnits <= 0) {
      delete nextHoldings[company.id];
    } else {
      nextHoldings[company.id] = {
        companyId: company.id,
        units: nextUnits,
        averageUnitValue: avgCost,
        totalAllocated: round2(nextUnits * avgCost),
      };
    }
  }

  const tx: VirtualTransaction = {
    id: `tx-r${round}-${existingTxCount + 1}-${company.simCode}`,
    round,
    timestamp: new Date().toISOString(),
    companyId: company.id,
    companyName: company.name,
    simCode: company.simCode,
    action,
    units: check.units,
    unitValue: check.unitValue,
    totalCredits: check.totalCredits,
    balanceAfter: nextCredits,
    note:
      action === 'ADD'
        ? 'Added virtual units in fictional simulation'
        : 'Reduced virtual units in fictional simulation',
  };

  return {
    ok: true,
    virtualCredits: nextCredits,
    holdings: nextHoldings,
    transaction: tx,
  };
}

export function computeMaxUnitsAffordable(virtualCredits: number, unitValue: number): number {
  if (!Number.isFinite(virtualCredits) || !Number.isFinite(unitValue) || unitValue <= 0) {
    return 0;
  }
  return Math.max(0, Math.floor(round2(virtualCredits) / round2(unitValue)));
}

export function computePortfolioMetrics(
  virtualCredits: number,
  startingCredits: number,
  holdings: Record<string, PortfolioHolding>,
  companies: FictionalCompany[]
): PortfolioMetrics {
  const companyMap = new Map(companies.map((c) => [c.id, c]));
  let investedValue = 0;
  let costBasis = 0;
  let companiesOwned = 0;

  const industryMap = new Map<FictionalIndustry, { value: number; holdingCount: number }>();

  for (const holding of Object.values(holdings)) {
    if (holding.units <= 0) continue;
    const company = companyMap.get(holding.companyId);
    if (!company) continue;

    companiesOwned += 1;
    const currentHoldingValue = round2(holding.units * company.currentValue);
    investedValue = round2(investedValue + currentHoldingValue);
    costBasis = round2(costBasis + holding.totalAllocated);

    const prev = industryMap.get(company.industry) ?? { value: 0, holdingCount: 0 };
    industryMap.set(company.industry, {
      value: round2(prev.value + currentHoldingValue),
      holdingCount: prev.holdingCount + 1,
    });
  }

  const totalValue = round2(virtualCredits + investedValue);
  const simulatedChange = round2(investedValue - costBasis);
  const simulatedChangePct = costBasis > 0 ? round2((simulatedChange / costBasis) * 100) : 0;
  const overallChangeFromStart = round2(totalValue - startingCredits);
  const overallChangeFromStartPct =
    startingCredits > 0 ? round2((overallChangeFromStart / startingCredits) * 100) : 0;

  const industryBreakdown = Array.from(industryMap.entries())
    .map(([industry, data]) => ({
      industry,
      value: data.value,
      sharePct: investedValue > 0 ? round2((data.value / investedValue) * 100) : 0,
      holdingCount: data.holdingCount,
    }))
    .sort((a, b) => b.value - a.value);

  const maxIndustryConcentrationPct = industryBreakdown[0]?.sharePct ?? 0;
  const topIndustry = industryBreakdown[0]?.industry ?? null;
  const industriesOwned = industryBreakdown.length;

  let diversificationLabel: PortfolioMetrics['diversificationLabel'] = 'Unallocated';
  if (companiesOwned > 0) {
    if (industriesOwned === 1 || maxIndustryConcentrationPct >= 65) {
      diversificationLabel = 'Concentrated';
    } else if (industriesOwned >= 4 && maxIndustryConcentrationPct < 45) {
      diversificationLabel = 'Broadly Spread';
    } else {
      diversificationLabel = 'Moderate';
    }
  }

  return {
    virtualCredits: round2(virtualCredits),
    investedValue,
    totalValue,
    costBasis,
    simulatedChange,
    simulatedChangePct,
    overallChangeFromStart,
    overallChangeFromStartPct,
    companiesOwned,
    industriesOwned,
    industryBreakdown,
    maxIndustryConcentrationPct,
    topIndustry,
    diversificationLabel,
  };
}
