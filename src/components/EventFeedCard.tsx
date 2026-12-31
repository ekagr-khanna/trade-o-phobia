import React, { useState } from 'react';
import { ChevronDown, ChevronUp, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import type { MarketEventRecord } from '../types/market';
import { formatSignedPct } from '../utils/format';

interface EventFeedCardProps {
  event: MarketEventRecord;
  reviewed?: boolean;
  onReview?: (eventId: string) => void;
  defaultExpanded?: boolean;
}

export const EventFeedCard: React.FC<EventFeedCardProps> = ({
  event,
  reviewed = false,
  onReview,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next && onReview && !reviewed) {
      onReview(event.id);
    }
  };

  const sentimentMeta =
    event.sentiment === 'positive'
      ? { label: 'Positive factor', tone: 'text-gain', Icon: TrendingUp }
      : event.sentiment === 'negative'
        ? { label: 'Negative factor', tone: 'text-loss', Icon: TrendingDown }
        : { label: 'Neutral shift', tone: 'text-muted', Icon: Minus };

  const Icon = sentimentMeta.Icon;
  const scopeText =
    event.scope === 'market'
      ? 'Broad fictional market'
      : event.scope === 'industry'
        ? `${event.affectedIndustry} sector`
        : 'Single fictional company';

  return (
    <article className="border-b border-line py-4 last:border-b-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className={`inline-flex items-center gap-1 font-medium ${sentimentMeta.tone}`}>
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              {sentimentMeta.label}
            </span>
            <span aria-hidden="true">·</span>
            <span>{scopeText}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {event.round > 0 ? `Day ${event.round}` : 'Prior history'}
            </span>
            {reviewed && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-accent">Reviewed</span>
              </>
            )}
          </div>

          <h4 className="mt-1.5 text-sm font-semibold text-ink">{event.title}</h4>
          <p className="mt-1 text-sm text-muted leading-relaxed">{event.summary}</p>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className={`font-mono text-xs font-medium tabular-nums ${sentimentMeta.tone}`}>
            {formatSignedPct(event.impactPct)} est.
          </span>
          <button
            type="button"
            onClick={handleToggle}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-ink transition-colors whitespace-nowrap cursor-pointer"
          >
            {expanded ? 'Hide why' : 'Why it moved'}
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 rounded-xl bg-surface/80 border border-line/70 p-3.5 text-sm leading-relaxed text-ink/90">
          <p className="text-xs font-semibold text-muted mb-1">Educational explanation (simulated event)</p>
          <p>{event.explanation}</p>
        </div>
      )}
    </article>
  );
};
