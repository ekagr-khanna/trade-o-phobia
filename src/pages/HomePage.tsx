import { ArrowRight, BookOpen, FastForward, Layers, Sparkles } from 'lucide-react';
import { CompanyMonogram } from '../components/CompanyMonogram';
import { EventFeedCard } from '../components/EventFeedCard';
import { MiniSparkline } from '../components/MiniSparkline';
import { SafeImage } from '../components/SafeImage';
import { LEARNING_TOPICS } from '../data/lessons';
import { SCENARIOS } from '../data/scenarios';
import type {
  AppRoute,
  FictionalCompany,
  MarketCondition,
  MarketEventRecord,
  PortfolioMetrics,
  ProgressionLevel,
} from '../types/market';
import { formatCredits, formatSignedPct, formatUnitValue, getDirectionMeta } from '../utils/format';

interface HomePageProps {
  displayName: string;
  round: number;
  marketCondition: MarketCondition;
  metrics: PortfolioMetrics;
  companies: FictionalCompany[];
  events: MarketEventRecord[];
  reviewedEventIds: string[];
  completedLessons: string[];
  completedScenariosCount: number;
  currentLevel: ProgressionLevel;
  onAdvanceRound: () => void;
  onOpenCompany: (companyId: string) => void;
  onNavigate: (route: AppRoute) => void;
  onReviewEvent: (eventId: string) => void;
}

export function HomePage({
  displayName,
  round,
  marketCondition,
  metrics,
  companies,
  events,
  reviewedEventIds,
  completedLessons,
  completedScenariosCount,
  currentLevel,
  onAdvanceRound,
  onOpenCompany,
  onNavigate,
  onReviewEvent,
}: HomePageProps) {
  const firstName = (displayName || 'Explorer').split(/\s+/)[0];

  const byMove = [...companies].sort((a, b) => {
    const ca = Math.abs(a.history[a.history.length - 1]?.changePct ?? 0);
    const cb = Math.abs(b.history[b.history.length - 1]?.changePct ?? 0);
    return cb - ca;
  });
  const notableMovers = byMove.slice(0, 4);

  const nextLesson =
    LEARNING_TOPICS.find((t) => !completedLessons.includes(t.id)) ?? LEARNING_TOPICS[0];
  const latestEvent = events[0];
  const changeDir = getDirectionMeta(metrics.overallChangeFromStartPct);

  return (
    <div className="space-y-8 animate-rise">
      {/* Greeting & Quick Controls */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            Round {round} · {marketCondition} market · {currentLevel.title}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
            Good to see you, {firstName}.
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-card border border-line text-ink text-sm font-semibold hover:bg-surface transition-colors cursor-pointer"
          >
            Explore Companies
            <ArrowRight className="w-4 h-4 text-accent" />
          </button>
          <button
            type="button"
            onClick={onAdvanceRound}
            className="sm:hidden inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-white text-sm font-semibold hover:bg-accent/92 transition-colors cursor-pointer"
          >
            <FastForward className="w-4 h-4" />
            Next Round
          </button>
        </div>
      </section>

      {/* Primary Editorial Grid: Featured Story + Portfolio Standing */}
      <section className="grid lg:grid-cols-[1.25fr_0.75fr] gap-6">
        {/* Featured Market Story */}
        <div className="rounded-[24px] overflow-hidden border border-line bg-card soft-shadow grid sm:grid-cols-[0.95fr_1.05fr]">
          <div className="relative min-h-[210px]">
            <SafeImage
              src="/src/assets/images/editorial_market_floor_1798718738843.jpg"
              alt="Sunlit architectural diorama of a fictional economy"
              aspectClass=""
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                Latest Simulated Story
              </p>
              <h2 className="font-display text-2xl font-semibold text-ink leading-snug">
                {latestEvent ? latestEvent.title : 'Calm opening across the fictional economy'}
              </h2>
              <p className="text-[14.5px] leading-relaxed text-muted">
                {latestEvent
                  ? latestEvent.summary
                  : 'All 12 invented companies begin near baseline valuation. Advance a round to observe synthetic events in motion.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('scenarios')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-ink transition-colors cursor-pointer"
              >
                Try a guided scenario
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-muted">
                {completedScenariosCount}/{SCENARIOS.length} completed
              </span>
            </div>
          </div>
        </div>

        {/* Portfolio Editorial Summary */}
        <div className="rounded-[24px] border border-line bg-card p-6 sm:p-7 soft-shadow flex flex-col justify-between gap-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Simulated Portfolio Value
            </p>
            <p className="font-mono text-3xl sm:text-[34px] font-semibold text-ink tabular-nums tracking-tight">
              {formatCredits(metrics.totalValue)}
              <span className="text-sm font-sans font-medium text-muted ml-2">SIM</span>
            </p>
            <p className={`font-mono text-sm font-medium tabular-nums ${changeDir.toneClass}`}>
              {changeDir.symbol} {formatSignedPct(metrics.overallChangeFromStartPct)} from start
            </p>
          </div>

          <div className="border-t border-line pt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted">Available Credits</p>
              <p className="font-mono text-base font-semibold text-ink tabular-nums mt-0.5">
                {formatCredits(metrics.virtualCredits)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Diversification</p>
              <p className="text-base font-semibold text-ink mt-0.5">
                {metrics.diversificationLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('portfolio')}
            className="w-full py-2.5 rounded-xl bg-surface text-ink text-sm font-semibold hover:bg-line/70 transition-colors cursor-pointer"
          >
            Inspect Portfolio ({metrics.companiesOwned}{' '}
            {metrics.companiesOwned === 1 ? 'company' : 'companies'})
          </button>
        </div>
      </section>

      {/* Recently Moved Companies */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">Notable movers</h2>
            <p className="text-sm text-muted">
              Fictional companies showing the largest simulated change in Round {round}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="text-sm font-semibold text-accent hover:underline cursor-pointer"
          >
            View all 12
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {notableMovers.map((company) => {
            const last = company.history[company.history.length - 1];
            const pct = last?.changePct ?? 0;
            const dir = getDirectionMeta(pct);
            return (
              <button
                key={company.id}
                type="button"
                onClick={() => onOpenCompany(company.id)}
                className="text-left bg-card border border-line rounded-2xl p-5 hover:border-accent/40 hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CompanyMonogram name={company.name} industry={company.industry} size="sm" />
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-semibold text-ink truncate">{company.name}</h3>
                    <p className="text-xs text-muted truncate">{company.industry}</p>
                  </div>
                </div>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-lg font-semibold text-ink tabular-nums">
                      {formatUnitValue(company.currentValue)}
                    </p>
                    <p className={`font-mono text-xs font-medium tabular-nums ${dir.toneClass}`}>
                      {dir.symbol} {formatSignedPct(pct)}
                    </p>
                  </div>
                  <MiniSparkline
                    values={company.history.slice(-14).map((h) => h.value)}
                    positive={pct >= 0}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Learning Challenge + Recent Events */}
      <section className="grid lg:grid-cols-[0.9fr_1.1fr] gap-6">
        <div className="rounded-[24px] border border-line bg-accent-soft/60 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              <Sparkles className="w-3.5 h-3.5" />
              Featured Academy Chapter
            </div>
            <h2 className="font-display text-2xl font-semibold text-ink leading-snug">
              {nextLesson.title}
            </h2>
            <p className="text-[14.5px] leading-relaxed text-ink/75">{nextLesson.summary}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-accent/15">
            <span className="text-xs text-ink/70 font-medium">
              {completedLessons.length}/{LEARNING_TOPICS.length} chapters complete ·{' '}
              {nextLesson.readTime}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('academy')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-white text-sm font-semibold hover:bg-accent/92 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Open Academy
            </button>
          </div>
        </div>

        <div className="rounded-[24px] border border-line bg-card p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3 mb-2">
            <h2 className="font-display text-2xl font-semibold text-ink">Recent events</h2>
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              <Layers className="w-3.5 h-3.5" />
              Simulated explanations
            </span>
          </div>
          <div>
            {events.slice(0, 3).map((ev) => (
              <EventFeedCard
                key={ev.id}
                event={ev}
                reviewed={reviewedEventIds.includes(ev.id)}
                onReview={onReviewEvent}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
