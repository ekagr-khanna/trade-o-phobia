import { useState } from 'react';
import { ArrowLeft, Bookmark } from 'lucide-react';
import { ActionPanel } from '../components/ActionPanel';
import { CompanyMonogram } from '../components/CompanyMonogram';
import { EventFeedCard } from '../components/EventFeedCard';
import { PriceChart } from '../components/PriceChart';
import type {
  FictionalCompany,
  MarketEventRecord,
  PortfolioHolding,
  SimulationPeriod,
  TransactionAction,
} from '../types/market';
import { formatCredits, formatSignedPct, formatUnitValue, getDirectionMeta } from '../utils/format';

interface CompanyDetailPageProps {
  company: FictionalCompany;
  virtualCredits: number;
  holding?: PortfolioHolding;
  watched: boolean;
  events: MarketEventRecord[];
  reviewedEventIds: string[];
  onBack: () => void;
  onToggleWatchlist: (companyId: string) => void;
  onExecuteAction: (companyId: string, action: TransactionAction, units: number) => { ok: boolean; error?: string };
  onReviewEvent: (eventId: string) => void;
}

export function CompanyDetailPage({
  company,
  virtualCredits,
  holding,
  watched,
  events,
  reviewedEventIds,
  onBack,
  onToggleWatchlist,
  onExecuteAction,
  onReviewEvent,
}: CompanyDetailPageProps) {
  const [period, setPeriod] = useState<SimulationPeriod>('FULL');
  const latest = company.history[company.history.length - 1];
  const pct = latest?.changePct ?? 0;
  const dir = getDirectionMeta(pct);
  const relatedEvents = events.filter((e) => e.affectedCompanyIds.includes(company.id));
  const simValuation = company.currentValue * company.simulatedUnitsOutstanding;

  return (
    <div className="space-y-7 animate-rise">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Explore
      </button>

      {/* Editorial Company Header */}
      <section className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
        <div className="flex items-start gap-4">
          <CompanyMonogram name={company.name} industry={company.industry} size="lg" />
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted">
              <span className="font-mono">{company.simCode}</span> · Fictional{' '}
              {company.industry} company · Est. {company.foundedYear} ({company.headquartersRegion})
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
              {company.name}
            </h1>
            <p className="text-[15.5px] text-muted max-w-2xl leading-relaxed">
              {company.tagline}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleWatchlist(company.id)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-colors shrink-0 cursor-pointer ${
            watched
              ? 'bg-accent-soft border-accent/30 text-accent'
              : 'bg-card border-line text-ink hover:bg-surface'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${watched ? 'fill-current' : ''}`} />
          {watched ? 'Watching' : 'Add to watchlist'}
        </button>
      </section>

      <div className="grid lg:grid-cols-[1.35fr_0.65fr] gap-6 items-start">
        <div className="space-y-6">
          {/* Price Chart Card */}
          <div className="rounded-[24px] border border-line bg-card p-6 soft-shadow space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="text-xs text-muted">Simulated unit value (fictional)</p>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="font-mono text-3xl sm:text-4xl font-semibold text-ink tabular-nums">
                    {formatUnitValue(company.currentValue)}
                  </span>
                  <span className="text-sm text-muted">SIM</span>
                  <span className={`font-mono text-sm font-semibold tabular-nums ${dir.toneClass}`}>
                    {dir.symbol} {formatSignedPct(pct)}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted">Simulated valuation</p>
                <p className="font-mono text-sm font-semibold text-ink tabular-nums mt-0.5">
                  {formatCredits(simValuation)} SIM
                </p>
              </div>
            </div>

            <PriceChart
              history={company.history}
              period={period}
              onPeriodChange={setPeriod}
              companyName={company.name}
            />
          </div>

          {/* Editorial Business Profile & Factors */}
          <div className="rounded-[24px] border border-line bg-card p-6 space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-semibold text-ink">
                About this fictional company
              </h2>
              <p className="text-[15px] leading-relaxed text-ink/85">{company.description}</p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-line">
              <div>
                <p className="text-xs text-muted">Demand index</p>
                <p className="font-mono text-xl font-semibold text-ink tabular-nums mt-1">
                  {Math.round(company.factors.demand * 100)}
                  <span className="text-xs text-muted font-sans font-normal ml-1">/ 100 base</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Business performance</p>
                <p className="font-mono text-xl font-semibold text-ink tabular-nums mt-1">
                  {Math.round(company.factors.businessPerformance * 100)}
                  <span className="text-xs text-muted font-sans font-normal ml-1">/ 100 base</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Volatility profile</p>
                <p className="text-xl font-semibold text-ink mt-1">{company.volatilityLevel}</p>
              </div>
            </div>

            <div className="rounded-xl bg-surface/70 border border-line/70 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                Learning note
              </p>
              <p className="text-sm leading-relaxed text-ink/85">{company.educationalNote}</p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Primary simulated value drivers
              </p>
              <div className="flex flex-wrap gap-2">
                {company.valueDrivers.map((driver) => (
                  <span
                    key={driver}
                    className="px-3 py-1 rounded-full bg-surface text-ink/85 text-xs font-medium"
                  >
                    {driver}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Related Event Timeline */}
          <div className="rounded-[24px] border border-line bg-card p-6">
            <h2 className="font-display text-2xl font-semibold text-ink mb-2">
              Simulated event timeline
            </h2>
            {relatedEvents.length === 0 ? (
              <p className="text-sm text-muted py-6">
                No direct simulated events have hit {company.name} yet. Advance rounds to see how
                sector and market news influence it.
              </p>
            ) : (
              <div>
                {relatedEvents.slice(0, 6).map((ev) => (
                  <EventFeedCard
                    key={ev.id}
                    event={ev}
                    reviewed={reviewedEventIds.includes(ev.id)}
                    onReview={onReviewEvent}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Right Action Column */}
        <div className="lg:sticky lg:top-24 space-y-4">
          <ActionPanel
            company={company}
            virtualCredits={virtualCredits}
            holding={holding}
            onExecute={(action, units) => onExecuteAction(company.id, action, units)}
          />
          {holding && holding.units > 0 && (
            <div className="rounded-2xl border border-line bg-card p-5 space-y-2.5 text-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Your virtual position
              </p>
              <div className="flex justify-between">
                <span className="text-muted">Units held</span>
                <span className="font-mono font-semibold text-ink tabular-nums">
                  {holding.units}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Average allocation</span>
                <span className="font-mono text-ink tabular-nums">
                  {formatUnitValue(holding.averageUnitValue)} SIM
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-line">
                <span className="text-muted">Current simulated value</span>
                <span className="font-mono font-semibold text-ink tabular-nums">
                  {formatCredits(holding.units * company.currentValue, true)} SIM
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
