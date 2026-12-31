import React from 'react';
import type { FictionalIndustry } from '../types/market';
import { formatCredits } from '../utils/format';

interface AllocationItem {
  industry: FictionalIndustry;
  value: number;
  sharePct: number;
  holdingCount: number;
}

interface AllocationChartProps {
  items: AllocationItem[];
  totalAllocated: number;
}

const SLICE_COLORS = [
  '#6B4EFF',
  '#168B73',
  '#D35E75',
  '#C4862D',
  '#5A78A8',
  '#8B6CC9',
  '#628B5B',
  '#8A839A',
];

export const AllocationChart: React.FC<AllocationChartProps> = ({ items, totalAllocated }) => {
  if (items.length === 0 || totalAllocated <= 0) {
    return (
      <div className="py-10 text-center text-sm text-muted">
        No fictional allocations yet. Add virtual units from the market to inspect how your portfolio spreads across industries.
      </div>
    );
  }

  const size = 188;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 72;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label="Fictional industry allocation chart"
          className="-rotate-90"
        >
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="var(--border-subtle)"
            strokeOpacity="0.4"
            strokeWidth={strokeWidth}
          />
          {items.map((item, idx) => {
            const fraction = item.value / totalAllocated;
            const dash = Math.max(0, fraction * circumference);
            const offset = -cumulativeOffset;
            cumulativeOffset += dash;
            return (
              <circle
                key={item.industry}
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke={SLICE_COLORS[idx % SLICE_COLORS.length]}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] text-muted">Allocated</span>
          <span className="font-mono text-sm font-semibold text-ink tabular-nums">
            {formatCredits(totalAllocated)}
          </span>
          <span className="text-[10px] text-muted">SIM CREDITS</span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {items.map((item, idx) => (
          <li key={item.industry} className="flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length] }}
                aria-hidden="true"
              />
              <span className="text-ink truncate">{item.industry}</span>
              <span className="text-xs text-muted whitespace-nowrap">
                · {item.holdingCount} {item.holdingCount === 1 ? 'co.' : 'cos.'}
              </span>
            </div>
            <div className="font-mono text-xs text-ink tabular-nums whitespace-nowrap shrink-0">
              {item.sharePct.toFixed(1)}%
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
