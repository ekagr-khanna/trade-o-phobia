import { useState } from 'react';
import { ArrowLeft, CheckCircle2, FastForward, Play } from 'lucide-react';
import { ActionPanel } from '../components/ActionPanel';
import { CompanyMonogram } from '../components/CompanyMonogram';
import { EventFeedCard } from '../components/EventFeedCard';
import { SafeImage } from '../components/SafeImage';
import { findScenarioById, SCENARIOS } from '../data/scenarios';
import { computePortfolioMetrics } from '../engine/portfolioEngine';
import type {
  ScenarioCompletionRecord,
  ScenarioSession,
  TransactionAction,
} from '../types/market';
import { formatCredits, formatSignedPct, formatUnitValue, getDirectionMeta } from '../utils/format';

interface ScenariosPageProps {
  activeScenario: ScenarioSession | null;
  completedScenarios: Record<string, ScenarioCompletionRecord>;
  onStartScenario: (scenarioId: string) => void;
  onScenarioAction: (
    companyId: string,
    action: TransactionAction,
    units: number
  ) => { ok: boolean; error?: string };
  onAdvanceScenarioRound: () => void;
  onSaveReflection: (promptKey: string, note: string) => void;
  onExitScenario: () => void;
}

const COVER_IMAGES = [
  '/src/assets/images/editorial_scenario_growth_1798718739794.jpg',
  '/src/assets/images/editorial_market_floor_1798718738843.jpg',
  '/src/assets/images/editorial_academy_objects_1798718742295.jpg',
];

export function ScenariosPage({
  activeScenario,
  completedScenarios,
  onStartScenario,
  onScenarioAction,
  onAdvanceScenarioRound,
  onSaveReflection,
  onExitScenario,
}: ScenariosPageProps) {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');

  if (activeScenario) {
    const def = findScenarioById(activeScenario.scenarioId);
    const metrics = computePortfolioMetrics(
      activeScenario.credits,
      activeScenario.startingCredits,
      activeScenario.holdings,
      activeScenario.companies
    );
    const selectedCompany =
      activeScenario.companies.find((c) => c.id === selectedCompanyId) ??
      activeScenario.companies[0];
    const dir = getDirectionMeta(metrics.overallChangeFromStartPct);

    return (
      <div className="space-y-7 animate-rise">
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={onExitScenario}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All scenarios
          </button>
          <span className="font-mono text-xs text-muted tabular-nums">
            Round {activeScenario.round} of {activeScenario.totalRounds} ·{' '}
            {formatCredits(metrics.totalValue)} SIM total
          </span>
        </div>

        <section className="rounded-[24px] border border-line bg-card p-6 sm:p-8 soft-shadow flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {def?.difficulty} scenario · {activeScenario.completed ? 'Completed' : 'In progress'}
            </p>
            <h1 className="font-display text-3xl font-semibold text-ink">{def?.title}</h1>
            <p className="text-[15px] text-muted leading-relaxed">{def?.learningGoal}</p>
          </div>
          {!activeScenario.completed && (
            <button
              type="button"
              onClick={onAdvanceScenarioRound}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-accent text-white text-sm font-semibold hover:bg-accent/92 transition-colors shrink-0 cursor-pointer"
            >
              <FastForward className="w-4 h-4" />
              {activeScenario.round + 1 >= activeScenario.totalRounds
                ? 'Finish scenario'
                : 'Next scenario round'}
            </button>
          )}
        </section>

        {activeScenario.completed && (
          <section className="rounded-[24px] border border-gain/30 bg-[#E8F6F2]/70 p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 text-gain">
              <CheckCircle2 className="w-6 h-6" />
              <h2 className="font-display text-2xl font-semibold text-ink">
                Scenario reflection report
              </h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div className="rounded-xl bg-card border border-line p-4">
                <p className="text-xs text-muted">Simulated outcome</p>
                <p className={`font-mono text-xl font-semibold tabular-nums mt-1 ${dir.toneClass}`}>
                  {formatSignedPct(metrics.overallChangeFromStartPct)}
                </p>
              </div>
              <div className="rounded-xl bg-card border border-line p-4">
                <p className="text-xs text-muted">Industries held</p>
                <p className="font-mono text-xl font-semibold text-ink tabular-nums mt-1">
                  {metrics.industriesOwned}
                </p>
              </div>
              <div className="rounded-xl bg-card border border-line p-4">
                <p className="text-xs text-muted">Diversification</p>
                <p className="text-lg font-semibold text-ink mt-1">
                  {metrics.diversificationLabel}
                </p>
              </div>
            </div>

            {def && (
              <div className="space-y-4 pt-2">
                {def.reflectionPrompts.map((prompt, idx) => (
                  <div key={prompt} className="space-y-1.5">
                    <label
                      htmlFor={`refl-${idx}`}
                      className="block text-sm font-medium text-ink"
                    >
                      {prompt}
                    </label>
                    <textarea
                      id={`refl-${idx}`}
                      rows={2}
                      value={activeScenario.reflectionNotes[String(idx)] ?? ''}
                      onChange={(e) => onSaveReflection(String(idx), e.target.value)}
                      placeholder="Write a brief takeaway for your own learning record…"
                      className="w-full rounded-xl bg-card border border-line px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="grid lg:grid-cols-[1.3fr_0.7fr] gap-6 items-start">
          <div className="space-y-6">
            <div className="rounded-[24px] border border-line bg-card p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-ink">
                Scenario fictional companies
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {activeScenario.companies.map((c) => {
                  const pct = c.history[c.history.length - 1]?.changePct ?? 0;
                  const cDir = getDirectionMeta(pct);
                  const active = selectedCompany.id === c.id;
                  const held = activeScenario.holdings[c.id]?.units ?? 0;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCompanyId(c.id)}
                      className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                        active
                          ? 'bg-accent-soft/70 border-accent/40'
                          : 'bg-app/50 border-line hover:border-ink/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CompanyMonogram name={c.name} industry={c.industry} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink truncate">{c.name}</p>
                          <p className="text-xs text-muted truncate">
                            {c.industry}
                            {held > 0 ? ` · ${held} held` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-sm font-semibold text-ink tabular-nums">
                          {formatUnitValue(c.currentValue)}
                        </p>
                        <p className={`font-mono text-[11px] tabular-nums ${cDir.toneClass}`}>
                          {formatSignedPct(pct)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[24px] border border-line bg-card p-6">
              <h2 className="font-display text-xl font-semibold text-ink mb-2">
                Scenario events
              </h2>
              {activeScenario.events.slice(0, 6).map((ev) => (
                <EventFeedCard key={ev.id} event={ev} />
              ))}
            </div>
          </div>

          <div className="lg:sticky lg:top-24">
            <ActionPanel
              company={selectedCompany}
              virtualCredits={activeScenario.credits}
              holding={activeScenario.holdings[selectedCompany.id]}
              onExecute={(action, units) => onScenarioAction(selectedCompany.id, action, units)}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-rise">
      <section className="space-y-1.5 pt-2 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Guided simulations · Isolated practice credit pools
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
          Market scenarios
        </h1>
        <p className="text-[15.5px] text-muted leading-relaxed">
          Step through short, authored stories covering supply shocks, booms, uncertainty, and
          recovery. Each scenario teaches a distinct market dynamic without touching your main
          sandbox portfolio.
        </p>
      </section>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SCENARIOS.map((sc, idx) => {
          const done = completedScenarios[sc.id];
          const cover = COVER_IMAGES[idx % COVER_IMAGES.length];
          return (
            <article
              key={sc.id}
              className="rounded-[24px] overflow-hidden border border-line bg-card soft-shadow flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 bg-surface">
                  <SafeImage
                    src={cover}
                    alt={sc.title}
                    aspectClass=""
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span className="font-semibold text-accent">{sc.difficulty}</span>
                    <span>{sc.totalRounds} rounds</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-ink leading-snug">
                    {sc.title}
                  </h2>
                  <p className="text-sm text-muted leading-relaxed">{sc.description}</p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 border-t border-line flex items-center justify-between gap-3">
                {done ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gain">
                    <CheckCircle2 className="w-4 h-4" />
                    Completed · {done.learningScore}/100
                  </span>
                ) : (
                  <span className="text-xs text-muted">
                    {formatCredits(sc.startingCredits)} SIM start
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onStartScenario(sc.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-white text-xs font-semibold hover:bg-accent/92 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  {done ? 'Replay' : 'Begin'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
