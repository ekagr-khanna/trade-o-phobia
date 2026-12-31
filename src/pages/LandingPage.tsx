import { ArrowRight, BookOpen, Compass, Layers, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { CompanyMonogram } from '../components/CompanyMonogram';
import { MiniSparkline } from '../components/MiniSparkline';
import { SafeImage } from '../components/SafeImage';
import type { FictionalCompany } from '../types/market';
import { formatSignedPct, formatUnitValue, getDirectionMeta } from '../utils/format';

interface LandingPageProps {
  companies: FictionalCompany[];
  onSignIn: () => void;
  onOpenPlans: () => void;
  onPreviewGuest: () => void;
}

export function LandingPage({
  companies,
  onSignIn,
  onOpenPlans,
  onPreviewGuest,
}: LandingPageProps) {
  // Select a balanced mixed snapshot of rising and falling fictional companies
  const sorted = [...companies].sort((a, b) => {
    const ca = a.history[a.history.length - 1]?.changePct ?? 0;
    const cb = b.history[b.history.length - 1]?.changePct ?? 0;
    return cb - ca;
  });
  const snapshot = [
    sorted[0],
    sorted[sorted.length - 1],
    sorted[1],
    sorted[sorted.length - 2],
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-app text-ink">
      {/* Calm top header */}
      <header className="sticky top-0 z-30 bg-app/90 backdrop-blur-md border-b border-line">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <BrandLogo />
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onOpenPlans}
              className="px-3.5 py-2 rounded-full text-sm font-medium text-muted hover:text-ink hover:bg-surface transition-colors whitespace-nowrap cursor-pointer"
            >
              Subscribe (₹49)
            </button>
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 sm:px-5 py-2 rounded-full bg-accent text-white text-sm font-semibold hover:bg-accent/92 transition-colors whitespace-nowrap cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="max-w-[1260px] mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-[1.08fr_0.92fr] gap-12 lg:gap-16 items-center">
          <div className="space-y-7 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              A fictional market-learning game by SOUEL
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-semibold leading-[1.08] tracking-tight text-ink">
              A fictional market. A world of decisions.
            </h1>
            <p className="text-[16px] sm:text-[17px] leading-[1.68] text-muted">
              Explore 12 invented companies across 8 industries. Practice allocating{' '}
              <strong className="font-semibold text-ink">50,000 virtual SIM CREDITS</strong>,
              step through simulated economic events, and understand why valuations rise and fall—in
              a calm learning space built for clarity.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-accent text-white text-[15px] font-semibold hover:bg-accent/92 transition-colors cursor-pointer"
              >
                Enter the Market
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onPreviewGuest}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-card border border-line text-ink text-[15px] font-medium hover:bg-surface/70 transition-colors cursor-pointer"
              >
                Explore as guest
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted pt-1">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-gain" />
                Zero real-money trading
              </span>
              <span aria-hidden="true">·</span>
              <span>Synthetic data only</span>
              <span aria-hidden="true">·</span>
              <span>No financial advice</span>
            </div>
          </div>

          {/* Editorial Hero Visual */}
          <div className="space-y-4">
            <div className="rounded-[28px] overflow-hidden border border-line bg-card soft-shadow">
              <SafeImage
                src="/src/assets/images/editorial_market_floor_1798718738843.jpg"
                alt="Minimal sunlit architectural model representing a calm fictional economy"
                aspectClass="aspect-[16/10]"
                className="w-full h-full object-cover"
              />
              <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 bg-card">
                <div>
                  <p className="text-xs text-muted">Starting sandbox allocation</p>
                  <p className="font-mono text-xl font-semibold text-ink tabular-nums mt-0.5">
                    50,000 SIM CREDITS
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted">Fictional economy scope</p>
                  <p className="text-sm font-semibold text-ink mt-0.5">
                    12 companies · 8 industries
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Synthetic Market Snapshot */}
      <section className="border-y border-line bg-card/65">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-8 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Simulated snapshot
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                Markets move both ways
              </h2>
            </div>
            <p className="text-sm text-muted max-w-md">
              Every fictional company uses an internal <span className="font-mono">SYN-*</span>{' '}
              code and responds to invented demand, performance, and sector events.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {snapshot.map((company) => {
              const latest = company.history[company.history.length - 1];
              const pct = latest?.changePct ?? 0;
              const dir = getDirectionMeta(pct);
              return (
                <article
                  key={company.id}
                  className="bg-card border border-line rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <CompanyMonogram name={company.name} industry={company.industry} size="sm" />
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-semibold text-ink truncate">
                          {company.name}
                        </h3>
                        <p className="text-xs text-muted truncate">
                          {company.simCode} · {company.industry}
                        </p>
                      </div>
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
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Three Learning Pillars (asymmetric editorial strip) */}
      <section className="max-w-[1260px] mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-semibold text-ink">
              Explore a living fiction
            </h3>
            <p className="text-[15px] leading-relaxed text-muted">
              Read plain-language profiles for invented companies spanning clean energy, modular
              mobility, synthetic healthcare, and digital craft—compare them side by side.
            </p>
          </div>
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#E6F4F0] text-gain flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-semibold text-ink">
              Play guided scenarios
            </h3>
            <p className="text-[15px] leading-relaxed text-muted">
              Step into curated multi-round simulations covering supply disruptions, rapid booms,
              and sudden uncertainty, then reflect on how diversification shaped outcomes.
            </p>
          </div>
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FBF1E4] text-[#9A5A1A] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-semibold text-ink">
              Interactive Academy
            </h3>
            <p className="text-[15px] leading-relaxed text-muted">
              Experiment with interactive Supply & Demand curves, volatility comparisons, and
              diversification calculators paired with short, clear knowledge checks.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom Callout + SOUEL Footer */}
      <footer className="border-t border-line bg-surface/50">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandLogo variant="full" className="h-24 sm:h-28 -ml-3" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
              A SOUEL Venture · We Build Worlds
            </p>
            <p className="text-sm text-muted max-w-xl">
              TRADE-O-PHOBIA is strictly an educational simulation. Virtual SIM CREDITS cannot be
              purchased, withdrawn, transferred, or redeemed for real money or prizes.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-white text-sm font-semibold hover:bg-ink/90 transition-colors shrink-0 cursor-pointer"
          >
            Start learning
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
