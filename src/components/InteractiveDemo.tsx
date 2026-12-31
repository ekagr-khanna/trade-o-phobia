import React, { useMemo, useState } from 'react';
import type { InteractiveDemoType } from '../types/market';

interface InteractiveDemoProps {
  type: InteractiveDemoType;
}

export const InteractiveDemo: React.FC<InteractiveDemoProps> = ({ type }) => {
  if (type === 'supply-demand') return <SupplyDemandDemo />;
  if (type === 'diversification') return <DiversificationDemo />;
  if (type === 'volatility-compare') return <VolatilityDemo />;
  return <MarketCycleDemo />;
};

const SupplyDemandDemo: React.FC = () => {
  const [demand, setDemand] = useState(60);
  const [supply, setSupply] = useState(50);

  const balanceState =
    demand - supply > 15
      ? 'Demand exceeds supply — upward pressure'
      : supply - demand > 15
        ? 'Supply exceeds demand — downward pressure'
        : 'Near balance — steadier simulated value';

  // Plot simple linear curves in SVG
  const x1 = 40;
  const x2 = 300;
  const mapY = (p: number) => 165 - ((p - 10) / 140) * 140;

  // Downward sloping demand line shifted up by demand slider
  const dStartY = mapY(Math.min(145, 72 + demand * 0.78));
  const dEndY = mapY(Math.max(12, 8 + demand * 0.62));
  // Upward sloping supply line shifted down (right) by supply slider
  const sStartY = mapY(Math.max(12, 72 - supply * 0.56));
  const sEndY = mapY(Math.min(145, 148 - supply * 0.56));

  // Exact intersection between Demand (x1,dStartY)-(x2,dEndY) and Supply (x1,sStartY)-(x2,sEndY)
  const dSlope = (dEndY - dStartY) / (x2 - x1);
  const sSlope = (sEndY - sStartY) / (x2 - x1);
  const denom = dSlope - sSlope;
  const t = Math.abs(denom) > 1e-6 ? (sStartY - dStartY) / (denom * (x2 - x1)) : 0.5;
  const clampedT = Math.min(0.95, Math.max(0.05, t));
  const eqX = x1 + clampedT * (x2 - x1);
  const eqY = dStartY + clampedT * (dEndY - dStartY);
  const equilibrium = Math.round(10 + ((165 - eqY) / 140) * 140);

  return (
    <div className="rounded-xl border border-line bg-surface/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 className="text-sm font-semibold text-ink">Interactive Supply & Demand Model</h4>
          <p className="text-xs text-muted">Adjust both sliders to observe equilibrium shift</p>
        </div>
        <div className="font-mono text-sm font-semibold text-ink tabular-nums">
          Equilibrium: {equilibrium} SIM
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 items-center">
        <svg viewBox="0 0 320 190" role="img" aria-label="Conceptual supply and demand diagram" className="w-full h-auto rounded-lg bg-card border border-line p-2">
          <line x1="40" y1="20" x2="40" y2="165" stroke="var(--border-subtle)" />
          <line x1="40" y1="165" x2="300" y2="165" stroke="var(--border-subtle)" />
          <text x="16" y="92" fill="var(--text-secondary)" fontSize="10" transform="rotate(-90 16 92)">Value</text>
          <text x="170" y="182" fill="var(--text-secondary)" fontSize="10" textAnchor="middle">Quantity</text>
          <line x1={x1} y1={dStartY} x2={x2} y2={dEndY} stroke="#6B4EFF" strokeWidth="2.4" />
          <line x1={x1} y1={sStartY} x2={x2} y2={sEndY} stroke="#168B73" strokeWidth="2.4" />
          <circle cx={eqX} cy={eqY} r="5.5" fill="var(--bg-card)" stroke="var(--text-primary)" strokeWidth="2" />
          <text x="48" y="34" fill="#6B4EFF" fontSize="10" fontWeight="600">Demand</text>
          <text x="250" y="34" fill="#168B73" fontSize="10" fontWeight="600">Supply</text>
        </svg>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="sd-demand" className="font-medium text-ink">Buyer Demand Level</label>
              <span className="font-mono text-muted tabular-nums">{demand} / 100</span>
            </div>
            <input
              id="sd-demand"
              type="range"
              min={15}
              max={95}
              value={demand}
              onChange={(e) => setDemand(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="sd-supply" className="font-medium text-ink">Available Supply Level</label>
              <span className="font-mono text-muted tabular-nums">{supply} / 100</span>
            </div>
            <input
              id="sd-supply"
              type="range"
              min={15}
              max={95}
              value={supply}
              onChange={(e) => setSupply(Number(e.target.value))}
              className="w-full accent-gain"
            />
          </div>

          <p className="text-xs leading-relaxed text-muted border-t border-line pt-3">
            {balanceState}
          </p>
        </div>
      </div>
    </div>
  );
};

const DiversificationDemo: React.FC = () => {
  const [techShare, setTechShare] = useState(80);
  const otherShare = 100 - techShare;

  // Illustrative simulated outcomes under a single-sector setback (-18% Tech, +4% Other)
  const techShockOutcome = (techShare * -0.18 + otherShare * 0.04).toFixed(1);
  // Illustrative simulated outcomes under a sector surge (+20% Tech, +2% Other)
  const techSurgeOutcome = (techShare * 0.2 + otherShare * 0.02).toFixed(1);
  // Broad downturn (-12% Tech, -8% Other)
  const broadDownturn = (techShare * -0.12 + otherShare * -0.08).toFixed(1);

  return (
    <div className="rounded-xl border border-line bg-surface/60 p-5">
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-ink">Concentration vs. Diversification Explorer</h4>
        <p className="text-xs text-muted">
          Shift the allocation between one fictional sector and a mix of unrelated sectors.
        </p>
      </div>

      <div className="mb-5">
        <div className="flex justify-between text-xs mb-1.5">
          <label htmlFor="div-slider" className="text-ink font-medium">
            Single Sector Share: <span className="font-mono tabular-nums">{techShare}%</span>
          </label>
          <span className="text-muted font-mono tabular-nums">Other Sectors: {otherShare}%</span>
        </div>
        <input
          id="div-slider"
          type="range"
          min={10}
          max={100}
          step={5}
          value={techShare}
          onChange={(e) => setTechShare(Number(e.target.value))}
          className="w-full accent-accent"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-line bg-card p-3.5">
          <p className="text-muted">Single-sector setback</p>
          <p className={`mt-1.5 font-mono text-base font-semibold tabular-nums ${Number(techShockOutcome) >= 0 ? 'text-gain' : 'text-loss'}`}>
            {Number(techShockOutcome) > 0 ? '+' : ''}{techShockOutcome}%
          </p>
          <p className="mt-1 text-muted">Illustrative mix swing</p>
        </div>
        <div className="rounded-lg border border-line bg-card p-3.5">
          <p className="text-muted">Single-sector surge</p>
          <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-gain">
            +{techSurgeOutcome}%
          </p>
          <p className="mt-1 text-muted">Concentration amplifies upswing too</p>
        </div>
        <div className="rounded-lg border border-line bg-card p-3.5">
          <p className="text-muted">Broad market downturn</p>
          <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-loss">
            {broadDownturn}%
          </p>
          <p className="mt-1 text-muted">All sectors dip together</p>
        </div>
      </div>
    </div>
  );
};

const VolatilityDemo: React.FC = () => {
  const calmPath = [100, 101.5, 100.8, 102.4, 103.1, 102.7, 104.5, 105.2, 106.0];
  const wildPath = [100, 108.5, 95.0, 111.2, 91.8, 104.0, 114.5, 99.6, 106.0];

  const toPoints = (arr: number[]) =>
    arr
      .map((v, i) => {
        const x = 30 + (i / (arr.length - 1)) * 340;
        const y = 128 - ((v - 86) / 34) * 104;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const spread = useMemo(() => {
    const swingCalm = Math.max(...calmPath) - Math.min(...calmPath);
    const swingWild = Math.max(...wildPath) - Math.min(...wildPath);
    return { swingCalm: swingCalm.toFixed(1), swingWild: swingWild.toFixed(1) };
  }, []);

  return (
    <div className="rounded-xl border border-line bg-surface/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="text-sm font-semibold text-ink">Same Ending Value, Very Different Journey</h4>
          <p className="text-xs text-muted">Both illustrative paths start at 100 and end at 106 SIM.</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className="text-gain">Low swing: {spread.swingCalm}</span>
          <span className="text-accent">High swing: {spread.swingWild}</span>
        </div>
      </div>

      <svg viewBox="0 0 400 148" role="img" aria-label="Volatility path comparison chart" className="w-full h-auto rounded-lg bg-card border border-line p-2">
        <line x1="30" y1="86" x2="370" y2="86" stroke="var(--border-subtle)" strokeDasharray="3 3" />
        <polyline fill="none" stroke="#6B4EFF" strokeWidth="2.4" points={toPoints(wildPath)} />
        <polyline fill="none" stroke="#168B73" strokeWidth="2.4" points={toPoints(calmPath)} />
      </svg>
    </div>
  );
};

const CYCLE_PHASES = [
  {
    name: 'Expansion',
    detail: 'Orders grow, hiring steadies, and fictional businesses invest in new capacity. Optimism climbs gradually.',
    riskNote: 'Values can rise faster than underlying performance late in an expansion.',
  },
  {
    name: 'Peak',
    detail: 'Growth slows from earlier highs while input costs and competition begin to tighten margins.',
    riskNote: 'Turning points are easy to miss while recent history still looks positive.',
  },
  {
    name: 'Slowdown / Downturn',
    detail: 'Households and fictional firms delay discretionary spending. Volatility widens and multiple sectors dip together.',
    riskNote: 'Broad downturns test patience and reveal concentration risk quickly.',
  },
  {
    name: 'Recovery',
    detail: 'Operating conditions stabilize unevenly. Stronger businesses adapt first while others mend balance sheets slowly.',
    riskNote: 'Recoveries rarely move in a single jump or follow identical timelines.',
  },
];

const MarketCycleDemo: React.FC = () => {
  const [active, setActive] = useState(0);
  const phase = CYCLE_PHASES[active];

  return (
    <div className="rounded-xl border border-line bg-surface/60 p-5">
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-ink">Explore the Four Market Cycle Phases</h4>
        <p className="text-xs text-muted">Select each phase to inspect how fictional conditions shift.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {CYCLE_PHASES.map((item, idx) => (
          <button
            key={item.name}
            type="button"
            onClick={() => setActive(idx)}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors text-left ${
              active === idx
                ? 'border-accent bg-accent text-white'
                : 'border-line bg-card text-muted hover:text-ink'
            }`}
          >
            0{idx + 1}. {item.name}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-line bg-card p-4">
        <h5 className="text-sm font-semibold text-ink">{phase.name}</h5>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{phase.detail}</p>
        <p className="mt-3 text-xs text-accent font-medium">Observation: {phase.riskNote}</p>
      </div>
    </div>
  );
};
