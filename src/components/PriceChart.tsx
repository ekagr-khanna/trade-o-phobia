import React, { useMemo, useState } from 'react';
import { computePeriodChangePct, sliceHistoryByPeriod } from '../engine/marketEngine';
import type { PricePoint, SimulationPeriod } from '../types/market';
import { formatSignedPct, formatUnitValue, getDirectionMeta } from '../utils/format';

interface PriceChartProps {
  history: PricePoint[];
  period: SimulationPeriod;
  onPeriodChange?: (period: SimulationPeriod) => void;
  companyName: string;
  showPeriodButtons?: boolean;
  height?: number;
}

const PERIOD_OPTIONS: Array<{ id: SimulationPeriod; label: string }> = [
  { id: '1D', label: '1 day' },
  { id: '1W', label: '1 week' },
  { id: '1M', label: '1 month' },
  { id: 'FULL', label: 'Full scenario' },
];

export const PriceChart: React.FC<PriceChartProps> = ({
  history,
  period,
  onPeriodChange,
  companyName,
  showPeriodButtons = true,
  height = 260,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const points = useMemo(() => sliceHistoryByPeriod(history, period), [history, period]);
  const changePct = useMemo(() => computePeriodChangePct(points), [points]);
  const dir = getDirectionMeta(changePct);

  const width = 760;
  const padLeft = 58;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { minVal, maxVal, coords, gridTicks } = useMemo(() => {
    const vals = points.map((p) => p.value);
    const rawMin = vals.length > 0 ? Math.min(...vals) : 0;
    const rawMax = vals.length > 0 ? Math.max(...vals) : 100;
    const pad = Math.max(1, (rawMax - rawMin) * 0.14);
    const mn = Math.max(0, rawMin - pad);
    const mx = rawMax + pad;
    const span = Math.max(0.01, mx - mn);

    const mapped = points.map((pt, idx) => {
      const x =
        points.length === 1
          ? padLeft + plotW / 2
          : padLeft + (idx / (points.length - 1)) * plotW;
      const y = padTop + plotH - ((pt.value - mn) / span) * plotH;
      return { x, y, pt };
    });

    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      value: mn + (mx - mn) * t,
      y: padTop + plotH - t * plotH,
    }));

    return { minVal: mn, maxVal: mx, coords: mapped, gridTicks: ticks };
  }, [points, plotW, plotH]);

  const activePoint = hoverIdx !== null && coords[hoverIdx] ? coords[hoverIdx] : null;
  const lineColor =
    changePct > 0.15
      ? 'var(--tone-positive)'
      : changePct < -0.15
        ? 'var(--tone-negative)'
        : 'var(--accent-secondary)';

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const gradientId = `sim-area-${companyName.replace(/[^a-z0-9]/gi, '').toLowerCase()}`;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="text-xs text-muted">
            Simulated period change
          </span>
          <span className={`font-mono text-sm font-medium tabular-nums ${dir.toneClass}`}>
            {dir.symbol} {formatSignedPct(changePct)} · {dir.label}
          </span>
          {activePoint && (
            <span className="text-xs font-mono text-ink tabular-nums">
              {activePoint.pt.dayLabel}: {formatUnitValue(activePoint.pt.value)} SIM
              {activePoint.pt.eventId ? ' · Event round' : ''}
            </span>
          )}
        </div>

        {showPeriodButtons && onPeriodChange && (
          <div
            role="tablist"
            aria-label="Simulation period"
            className="inline-flex items-center gap-1 rounded-lg bg-surface p-1 border border-line"
          >
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={period === opt.id}
                onClick={() => onPeriodChange(opt.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  period === opt.id
                    ? 'bg-accent text-white'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Simulated value chart for ${companyName}, range ${formatUnitValue(minVal)} to ${formatUnitValue(maxVal)} SIM CREDITS`}
          className="w-full h-auto select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.14" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          {gridTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="var(--border-subtle)"
                strokeOpacity="0.55"
                strokeDasharray="3 4"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                fill="var(--text-secondary)"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                {tick.value.toFixed(0)}
              </text>
            </g>
          ))}

          {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={lineColor}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Event marker rings */}
          {coords.map((c, idx) =>
            c.pt.eventId ? (
              <circle
                key={`ev-${idx}`}
                cx={c.x}
                cy={c.y}
                r="4.2"
                fill="var(--bg-card)"
                stroke="var(--accent-secondary)"
                strokeWidth="2"
              />
            ) : null
          )}

          {/* Hover guide */}
          {activePoint && (
            <g>
              <line
                x1={activePoint.x}
                y1={padTop}
                x2={activePoint.x}
                y2={padTop + plotH}
                stroke="var(--text-secondary)"
                strokeDasharray="3 3"
              />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="5"
                fill={lineColor}
                stroke="var(--bg-card)"
                strokeWidth="2"
              />
            </g>
          )}

          {/* X-axis edge labels */}
          {coords.length > 0 && (
            <>
              <text
                x={coords[0].x}
                y={height - 10}
                textAnchor="start"
                fill="var(--text-secondary)"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                {coords[0].pt.dayLabel}
              </text>
              {coords.length > 2 && (
                <text
                  x={coords[Math.floor(coords.length / 2)].x}
                  y={height - 10}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {coords[Math.floor(coords.length / 2)].pt.dayLabel}
                </text>
              )}
              <text
                x={coords[coords.length - 1].x}
                y={height - 10}
                textAnchor="end"
                fill="var(--text-secondary)"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                {coords[coords.length - 1].pt.dayLabel}
              </text>
            </>
          )}

          {/* Interactive hit zones */}
          {coords.map((c, idx) => {
            const bandW = coords.length > 1 ? plotW / (coords.length - 1) : plotW;
            return (
              <rect
                key={`hit-${idx}`}
                x={c.x - bandW / 2}
                y={padTop}
                width={bandW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(idx)}
                onFocus={() => setHoverIdx(idx)}
                style={{ cursor: 'crosshair' }}
              />
            );
          })}
        </svg>
      </div>
      <p className="mt-2 text-xs text-muted">
        Synthetic chart generated inside TRADE-O-PHOBIA · Ring markers indicate simulated event rounds · Not real market data
      </p>
    </div>
  );
};
