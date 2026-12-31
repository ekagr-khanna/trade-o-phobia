export function formatCredits(value: number, showDecimals = false): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
}

export function formatUnitValue(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatCompactValuation(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (safe >= 1_000_000_000) {
    return `${(safe / 1_000_000_000).toFixed(2)}B`;
  }
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(2)}M`;
  }
  if (safe >= 1_000) {
    return `${(safe / 1_000).toFixed(1)}K`;
  }
  return safe.toFixed(0);
}

export function formatSignedPct(pct: number): string {
  const safe = Number.isFinite(pct) ? pct : 0;
  const sign = safe > 0.005 ? '+' : '';
  return `${sign}${safe.toFixed(2)}%`;
}

export function formatSignedCredits(value: number, showDecimals = false): string {
  const safe = Number.isFinite(value) ? value : 0;
  const sign = safe > 0.005 ? '+' : safe < -0.005 ? '-' : '';
  return `${sign}${formatCredits(Math.abs(safe), showDecimals)}`;
}

export function formatDayLabel(round: number): string {
  return `Day ${round}`;
}

export function getDirectionMeta(pct: number): {
  label: 'Rising' | 'Falling' | 'Steady';
  toneClass: string;
  symbol: string;
} {
  if (pct > 0.15) {
    return { label: 'Rising', toneClass: 'text-gain', symbol: '▲' };
  }
  if (pct < -0.15) {
    return { label: 'Falling', toneClass: 'text-loss', symbol: '▼' };
  }
  return { label: 'Steady', toneClass: 'text-muted', symbol: '—' };
}

/** Gentle, optional Web Audio UI feedback tones. Silent if disabled or unavailable. */
export function playUiTone(kind: 'action' | 'advance' | 'complete', enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (kind === 'action') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.08);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (kind === 'advance') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.11);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554.37, now + 0.09);
      osc.frequency.setValueAtTime(659.25, now + 0.18);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.start(now);
      osc.stop(now + 0.38);
    }
  } catch {
    // Audio playback is strictly optional
  }
}
