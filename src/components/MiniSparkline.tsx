import React from 'react';
import type { PricePoint } from '../types/market';

interface MiniSparklineProps {
  points?: PricePoint[];
  values?: number[];
  positive?: boolean;
  width?: number;
  height?: number;
  label?: string;
}

export const MiniSparkline: React.FC<MiniSparklineProps> = ({
  points,
  values,
  positive,
  width = 96,
  height = 30,
  label = 'Simulated trend',
}) => {
  const numericValues = values ?? (points ? points.map((p) => p.value) : []);
  if (numericValues.length < 2) {
    return <span className="text-xs text-muted">—</span>;
  }

  const min = Math.min(...numericValues);
  const max = Math.max(...numericValues);
  const span = Math.max(0.01, max - min);
  const padY = 3;

  const coords = numericValues.map((v, i) => {
    const x = (i / (numericValues.length - 1)) * width;
    const y = height - padY - ((v - min) / span) * (height - padY * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const isUp =
    positive !== undefined
      ? positive
      : numericValues[numericValues.length - 1] >= numericValues[0];
  const strokeColor = isUp ? 'var(--tone-positive)' : 'var(--tone-negative)';

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="overflow-visible shrink-0"
    >
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(' ')}
      />
      <circle
        cx={coords[coords.length - 1].split(',')[0]}
        cy={coords[coords.length - 1].split(',')[1]}
        r="2.4"
        fill={strokeColor}
      />
    </svg>
  );
};
