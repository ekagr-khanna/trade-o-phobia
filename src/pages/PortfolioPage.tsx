import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { AllocationChart } from '../components/AllocationChart';
import { CompanyMonogram } from '../components/CompanyMonogram';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type {
  FictionalCompany,
  PortfolioHolding,
  PortfolioMetrics,
  VirtualTransaction,
} from '../types/market';
import {
  formatCredits,
  formatSignedCredits,
  formatSignedPct,
  formatUnitValue,
  getDirectionMeta,
} from '../utils/format';

interface PortfolioPageProps {
  metrics: PortfolioMetrics;
  holdings: Record<string, PortfolioHolding>;
  companies: FictionalCompany[];
  transactions: VirtualTransaction[];
  onOpenCompany: (companyId: string) => void;
  onExplore: () => void;
  onResetSimulation: () => void;
}

export function PortfolioPage({
  metrics,
  holdings,
  companies,
  transactions,
  onOpenCompany,
  onExplore,
  onResetSimulation,
}: PortfolioPageProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const positions = Object.values(holdings)
    .filter((h) => h.units > 0)
    .map((h) => {
      const company = companies.find((c) => c.id === h.companyId);
      if (!company) return null;
      const currentValue = h.units * company.currentValue;
      const diff = currentValue - h.totalAllocated;
      const diffPct = h.totalAllocated > 0 ? (diff / h.totalAllocated) * 100 : 0;
      return { holding: h, company, currentValue, diff, diffPct };
    })
    .filter(Boolean) as Array<{
    holding: PortfolioHolding;
    company: FictionalCompany;
    currentValue: number;
    diff: number;
    diffPct: number;
  }>;

  const overallDir = getDirectionMeta(metrics.overallChangeFromStartPct);

  return (
    <div className="space-y-8 animate-rise">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            Virtual holdings · Zero real-world monetary value
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
            Your portfolio
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-line text-sm font-medium text-muted hover:text-ink hover:bg-surface transition-colors self-start md:self-auto cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset simulation
        </button>
      </section>

      {/* Portfolio Valuation Hero Strip */}
      <section className="rounded-[24px] border border-line bg-card p-6 sm:p-8 soft-shadow grid md:grid-cols-[1.2fr_1fr] gap-8 items-center">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Total simulated value
          </p>
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-mono text-4xl sm:text-[42px] font-semibold text-ink tabular-nums tracking-tight">
              {formatCredits(metrics.totalValue, true)}
            </span>
            <span className="text-sm font-medium text-muted">SIM CREDITS</span>
          </div>
          <p className={`font-mono text-sm font-medium tabular-nums ${overallDir.toneClass}`}>
            {formatSignedCredits(metrics.overallChangeFromStart, true)} SIM (
            {formatSignedPct(metrics.overallChangeFromStartPct)}) since start
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 border-t md:border-t-0 md:border-l border-line pt-5 md:pt-0 md:pl-8">
          <div>
            <p className="text-xs text-muted">Available</p>
            <p className="font-mono text-lg font-semibold text-ink tabular-nums mt-0.5">
              {formatCredits(metrics.virtualCredits)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted">Allocated</p>
            <p className="font-mono text-lg font-semibold text-ink tabular-nums mt-0.5">
              {formatCredits(metrics.investedValue)}
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="text-xs text-muted">Diversification</p>
            <p className="text-base font-semibold text-ink mt-1">
              {metrics.diversificationLabel}
            </p>
          </div>
        </div>
      </section>

      {/* Allocation & Insights */}
      <section className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
        <div className="rounded-[24px] border border-line bg-card p-6 sm:p-7">
          <div className="mb-5">
            <h2 className="font-display text-2xl font-semibold text-ink">Industry allocation</h2>
            <p className="text-sm text-muted">
              Distribution of virtual units across fictional sectors
            </p>
          </div>
          <AllocationChart items={metrics.industryBreakdown} totalAllocated={metrics.investedValue} />
        </div>

        <div className="rounded-[24px] border border-line bg-surface/65 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Portfolio observation
            </p>
            <h3 className="font-display text-xl font-semibold text-ink">
              {metrics.companiesOwned === 0
                ? 'Ready to begin exploring'
                : `${metrics.companiesOwned} fictional ${
                    metrics.companiesOwned === 1 ? 'company' : 'companies'
                  } across ${metrics.industriesOwned} ${
                    metrics.industriesOwned === 1 ? 'industry' : 'industries'
                  }`}
            </h3>
            <p className="text-sm leading-relaxed text-ink/80">
              {metrics.companiesOwned === 0
                ? 'You hold 100% virtual credits right now. Explore fictional companies to observe how spreading allocations across different industries affects volatility.'
                : metrics.maxIndustryConcentrationPct >= 65
                  ? `Your largest sector (${metrics.topIndustry}) makes up ${metrics.maxIndustryConcentrationPct.toFixed(
                      0
                    )}% of allocated units. Higher concentration amplifies both upswings and setbacks when sector events hit.`
                  : 'Your simulated allocations are spread across multiple unrelated fictional sectors, helping soften single-company surprises.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-ink transition-colors cursor-pointer"
          >
            Explore fictional companies
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Active Positions */}
      <section className="rounded-[24px] border border-line bg-card p-6 sm:p-7 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-ink">Active positions</h2>
        {positions.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm text-muted">No virtual holdings yet.</p>
            <button
              type="button"
              onClick={onExplore}
              className="px-5 py-2.5 rounded-full bg-accent text-white text-sm font-semibold hover:bg-accent/92 transition-colors cursor-pointer"
            >
              Browse companies
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead>
                <tr className="border-b border-line text-xs text-muted">
                  <th className="py-2.5 pr-4 font-medium">Company</th>
                  <th className="py-2.5 px-3 font-medium text-right">Units</th>
                  <th className="py-2.5 px-3 font-medium text-right">Avg Value</th>
                  <th className="py-2.5 px-3 font-medium text-right">Current Value</th>
                  <th className="py-2.5 px-3 font-medium text-right">Simulated Change</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {positions.map(({ holding, company, currentValue, diff, diffPct }) => {
                  const dir = getDirectionMeta(diffPct);
                  return (
                    <tr key={company.id} className="border-b border-line/60 last:border-b-0">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <CompanyMonogram name={company.name} industry={company.industry} size="sm" />
                          <div>
                            <p className="font-semibold text-ink">{company.name}</p>
                            <p className="text-xs text-muted">
                              <span className="font-mono">{company.simCode}</span> · {company.industry}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-ink">
                        {holding.units}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-muted">
                        {formatUnitValue(holding.averageUnitValue)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-ink">
                        {formatCredits(currentValue, true)}
                      </td>
                      <td className={`py-3.5 px-3 text-right font-mono tabular-nums ${dir.toneClass}`}>
                        {formatSignedCredits(diff, true)} ({formatSignedPct(diffPct)})
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenCompany(company.id)}
                          className="text-xs font-semibold text-accent hover:underline cursor-pointer"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Immutable Transaction History */}
      <section className="rounded-[24px] border border-line bg-card p-6 sm:p-7 space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">Virtual activity log</h2>
          <p className="text-sm text-muted">
            Append-only history of your simulated unit additions and reductions
          </p>
        </div>
        {transactions.length === 0 ? (
          <p className="text-sm text-muted py-6">No simulated actions recorded yet.</p>
        ) : (
          <div className="divide-y divide-line">
            {transactions.slice(0, 20).map((tx) => (
              <div
                key={tx.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-ink">
                    <span
                      className={`inline-block mr-2 text-xs font-semibold uppercase tracking-wide ${
                        tx.action === 'ADD' ? 'text-gain' : 'text-loss'
                      }`}
                    >
                      {tx.action === 'ADD' ? 'Added' : 'Reduced'}
                    </span>
                    {tx.units} virtual unit{tx.units === 1 ? '' : 's'} · {tx.companyName}
                  </p>
                  <p className="text-xs text-muted mt-0.5 font-mono tabular-nums">
                    Round {tx.round} · {tx.simCode} · {formatUnitValue(tx.unitValue)} SIM/unit
                  </p>
                </div>
                <div className="text-right font-mono text-xs tabular-nums">
                  <p className="font-semibold text-ink">
                    {formatCredits(tx.totalCredits, true)} SIM
                  </p>
                  <p className="text-muted">Bal: {formatCredits(tx.balanceAfter)} SIM</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirmReset}
        title="Reset virtual simulation?"
        description="This returns your sandbox to Round 1 with 50,000 SIM CREDITS and clears current positions. Your completed Academy lessons and scenario records stay saved."
        confirmLabel="Reset simulation"
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          onResetSimulation();
        }}
      />
    </div>
  );
}
