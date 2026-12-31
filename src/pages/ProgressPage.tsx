import { Award, CheckCircle2, Lock } from 'lucide-react';
import { LEARNING_TOPICS } from '../data/lessons';
import { SCENARIOS } from '../data/scenarios';
import { PROGRESSION_LEVELS, type ProgressionSummary } from '../engine/progressionEngine';
import type { ScenarioCompletionRecord } from '../types/market';

interface ProgressPageProps {
  progression: ProgressionSummary;
  completedLessons: string[];
  quizScores: Record<string, { correct: number; total: number }>;
  completedScenarios: Record<string, ScenarioCompletionRecord>;
  reviewedEventsCount: number;
}

export function ProgressPage({
  progression,
  completedLessons,
  quizScores,
  completedScenarios,
  reviewedEventsCount,
}: ProgressPageProps) {
  const { currentLevel, nextLevel, points, progressToNextPct, badges, unlockedBadgeCount } =
    progression;
  const scenariosDone = Object.keys(completedScenarios).length;
  const quizzesAttempted = Object.keys(quizScores).length;

  return (
    <div className="space-y-8 animate-rise">
      <section className="space-y-1.5 pt-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Learning progression · Non-monetary milestones
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
          Your progress
        </h1>
      </section>

      {/* Level Spotlight */}
      <section className="rounded-[24px] border border-line bg-card p-6 sm:p-8 soft-shadow grid md:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Level {currentLevel.code} · {currentLevel.title}
          </p>
          <h2 className="font-display text-3xl font-semibold text-ink tabular-nums">
            {points} learning points
          </h2>
          <p className="text-[15px] text-muted leading-relaxed">{currentLevel.description}</p>
          <div className="pt-2 space-y-2">
            <div className="flex justify-between text-xs text-muted">
              <span>
                {nextLevel ? `Progress to ${nextLevel.title}` : 'Highest level reached'}
              </span>
              <span className="font-mono tabular-nums">{progressToNextPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-surface overflow-hidden">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${progressToNextPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t md:border-t-0 md:border-l border-line pt-5 md:pt-0 md:pl-8 text-sm">
          <div>
            <p className="text-xs text-muted">Chapters complete</p>
            <p className="font-mono text-2xl font-semibold text-ink tabular-nums mt-0.5">
              {completedLessons.length}/{LEARNING_TOPICS.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted">Scenarios done</p>
            <p className="font-mono text-2xl font-semibold text-ink tabular-nums mt-0.5">
              {scenariosDone}/{SCENARIOS.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted">Quizzes checked</p>
            <p className="font-mono text-2xl font-semibold text-ink tabular-nums mt-0.5">
              {quizzesAttempted}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted">Events studied</p>
            <p className="font-mono text-2xl font-semibold text-ink tabular-nums mt-0.5">
              {reviewedEventsCount}
            </p>
          </div>
        </div>
      </section>

      {/* Level Path */}
      <section className="rounded-[24px] border border-line bg-card p-6 sm:p-7 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-ink">Learning path</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PROGRESSION_LEVELS.map((lvl) => {
            const reached = points >= lvl.minPoints;
            return (
              <div
                key={lvl.code}
                className={`rounded-2xl border p-4 space-y-1.5 ${
                  reached
                    ? 'bg-accent-soft/65 border-accent/30'
                    : 'bg-app/50 border-line opacity-75'
                }`}
              >
                <p className="font-mono text-[11px] font-semibold text-accent">
                  {lvl.code} · {lvl.minPoints} pts
                </p>
                <p className="text-sm font-semibold text-ink">{lvl.title}</p>
                <p className="text-xs text-muted leading-relaxed">{lvl.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Learning badges ({unlockedBadgeCount}/{badges.length})
          </h2>
          <p className="text-xs text-muted">Rewarding curiosity and reflection, never money</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((badge) => (
            <article
              key={badge.id}
              className={`rounded-2xl border p-5 space-y-2.5 ${
                badge.unlocked ? 'bg-card border-line' : 'bg-surface/45 border-line/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    badge.unlocked ? 'bg-[#E6F4F0] text-gain' : 'bg-surface text-muted'
                  }`}
                >
                  {badge.unlocked ? <Award className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                {badge.unlocked && <CheckCircle2 className="w-4 h-4 text-gain" />}
              </div>
              <h3 className="text-[15px] font-semibold text-ink">{badge.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{badge.description}</p>
              <p className="text-[11px] font-medium text-ink/60 pt-1">{badge.criteria}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
