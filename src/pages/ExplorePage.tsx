import { useMemo, useState } from 'react';
import { Bookmark, Check, Search, X } from 'lucide-react';
import { CompanyMonogram } from '../components/CompanyMonogram';
import { MiniSparkline } from '../components/MiniSparkline';
import type { FictionalCompany, FictionalIndustry, PortfolioHolding } from '../types/market';
import { formatSignedPct, formatUnitValue, getDirectionMeta } from '../utils/format';

interface ExplorePageProps {
  companies: FictionalCompany[];
  holdings: Record<string, PortfolioHolding>;
  watchlist: string[];
  onToggleWatchlist: (companyId: string) => void;
  onOpenCompany: (companyId: string) => void;
}

const ALL_INDUSTRIES: Array<'All' | 'Watchlist' | FictionalIndustry> = [
  'All',
  'Watchlist',
  'Technology',
  'Energy',
  'Mobility',
  'Healthcare',
  'Consumer Goods',
  'Manufacturing',
  'Agriculture',
  'Infrastructure',
];

export function ExplorePage({
  companies,
  holdings,
  watchlist,
  onToggleWatchlist,
  onOpenCompany,
}: ExplorePageProps) {
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState<'All' | 'Watchlist' | FictionalIndustry>('All');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return companies.filter((c) => {
      if (industry === 'Watchlist' && !watchlist.includes(c.id)) return false;
      if (industry !== 'All' && industry !== 'Watchlist' && c.industry !== industry) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.simCode.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q)
      );
    });
  }, [companies, industry, query, watchlist]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const comparedCompanies = useMemo(
    () => compareIds.map((id) => companies.find((c) => c.id === id)).filter(Boolean) as FictionalCompany[],
    [compareIds, companies]
  );

  return (
    <div className="space-y-7 animate-rise">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            Fictional universe · Synthetic identifiers only
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
            Explore companies
          </h1>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, SYN code, or sector…"
            aria-label="Search fictional companies"
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-card border border-line text-sm text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none"
          />
        </div>
      </section>

      {/* Industry Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {ALL_INDUSTRIES.map((cat) => {
          const active = industry === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setIndustry(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                active
                  ? 'bg-accent text-white border-accent'
                  : 'bg-card text-muted border-line hover:text-ink hover:border-ink/20'
              }`}
            >
              {cat === 'Watchlist' ? `Watchlist (${watchlist.length})` : cat}
            </button>
          );
        })}
      </div>

      {/* Side-by-side comparison tray */}
      {comparedCompanies.length > 0 && (
        <section className="rounded-[24px] border border-accent/25 bg-card p-6 soft-shadow space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Company comparison ({comparedCompanies.length}/3)
              </h2>
              <p className="text-xs text-muted">
                Compare fictional business drivers side by side
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[560px]">
              <thead>
                <tr className="border-b border-line text-xs text-muted">
                  <th className="py-2 pr-4 font-medium">Company</th>
                  <th className="py-2 px-3 font-medium">Sector</th>
                  <th className="py-2 px-3 font-medium text-right">Simulated Value</th>
                  <th className="py-2 px-3 font-medium text-right">Last Change</th>
                  <th className="py-2 px-3 font-medium">Volatility</th>
                  <th className="py-2 px-3 font-medium text-right">Demand</th>
                  <th className="py-2 pl-3 font-medium text-right">Performance</th>
                </tr>
              </thead>
              <tbody>
                {comparedCompanies.map((c) => {
                  const pct = c.history[c.history.length - 1]?.changePct ?? 0;
                  const dir = getDirectionMeta(pct);
                  return (
                    <tr key={c.id} className="border-b border-line/70 last:border-b-0">
                      <td className="py-3 pr-4 font-semibold text-ink">{c.name}</td>
                      <td className="py-3 px-3 text-muted">{c.industry}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                        {formatUnitValue(c.currentValue)}
                      </td>
                      <td className={`py-3 px-3 text-right font-mono tabular-nums ${dir.toneClass}`}>
                        {formatSignedPct(pct)}
                      </td>
                      <td className="py-3 px-3 text-muted">{c.volatilityLevel}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                        {Math.round(c.factors.demand * 100)}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono tabular-nums text-ink">
                        {Math.round(c.factors.businessPerformance * 100)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Company Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-line bg-card p-12 text-center space-y-2">
          <p className="text-base font-semibold text-ink">No fictional companies matched</p>
          <p className="text-sm text-muted">Try clearing your search or selecting another sector.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((company) => {
            const last = company.history[company.history.length - 1];
            const pct = last?.changePct ?? 0;
            const dir = getDirectionMeta(pct);
            const watched = watchlist.includes(company.id);
            const comparing = compareIds.includes(company.id);
            const held = holdings[company.id]?.units ?? 0;

            return (
              <article
                key={company.id}
                className="bg-card border border-line rounded-[22px] p-5 flex flex-col justify-between gap-4 hover:border-accent/40 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenCompany(company.id)}
                      className="flex items-center gap-3 text-left min-w-0 cursor-pointer group"
                    >
                      <CompanyMonogram name={company.name} industry={company.industry} />
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-ink group-hover:text-accent transition-colors truncate">
                          {company.name}
                        </h3>
                        <p className="text-xs text-muted truncate">
                          <span className="font-mono">{company.simCode}</span> · {company.industry}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWatchlist(company.id)}
                      aria-label={watched ? `Remove ${company.name} from watchlist` : `Watch ${company.name}`}
                      className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
                        watched
                          ? 'bg-accent-soft border-accent/30 text-accent'
                          : 'bg-surface border-transparent text-muted hover:text-ink'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${watched ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <p className="text-sm text-muted leading-relaxed line-clamp-2">
                    {company.tagline}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-line">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-muted">Simulated value (SIM)</p>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-xl font-semibold text-ink tabular-nums">
                          {formatUnitValue(company.currentValue)}
                        </span>
                        <span className={`font-mono text-xs font-medium tabular-nums ${dir.toneClass}`}>
                          {dir.symbol} {formatSignedPct(pct)}
                        </span>
                      </div>
                    </div>
                    <MiniSparkline
                      values={company.history.slice(-16).map((h) => h.value)}
                      positive={pct >= 0}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted">
                      {company.volatilityLevel} volatility
                      {held > 0 ? ` · ${held} held` : ''}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompare(company.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium border transition-colors cursor-pointer ${
                          comparing
                            ? 'bg-accent-soft text-accent border-accent/30'
                            : 'bg-surface text-muted border-transparent hover:text-ink'
                        }`}
                      >
                        {comparing && <Check className="w-3 h-3" />}
                        Compare
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenCompany(company.id)}
                        className="font-semibold text-accent hover:underline cursor-pointer"
                      >
                        Profile
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
