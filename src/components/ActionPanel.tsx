import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { computeMaxUnitsAffordable, validateVirtualAction } from '../engine/portfolioEngine';
import type { FictionalCompany, PortfolioHolding, TransactionAction } from '../types/market';
import { formatCredits, formatUnitValue } from '../utils/format';

interface ActionPanelProps {
  company: FictionalCompany;
  virtualCredits: number;
  holding?: PortfolioHolding;
  onExecute: (action: TransactionAction, units: number) => { ok: boolean; error?: string };
}

export const ActionPanel: React.FC<ActionPanelProps> = ({
  company,
  virtualCredits,
  holding,
  onExecute,
}) => {
  const [action, setAction] = useState<TransactionAction>('ADD');
  const [rawInput, setRawInput] = useState<string>('1');
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; message: string } | null>(null);

  const ownedUnits = holding?.units ?? 0;
  const maxAdd = computeMaxUnitsAffordable(virtualCredits, company.currentValue);
  const parsedUnits = rawInput.trim() === '' ? 0 : Number(rawInput);

  const preview = useMemo(
    () =>
      validateVirtualAction({
        action,
        rawUnits: parsedUnits,
        company,
        virtualCredits,
        holding,
      }),
    [action, parsedUnits, company, virtualCredits, holding]
  );

  const applyFraction = (fraction: number) => {
    setFeedback(null);
    const maxUnits = action === 'ADD' ? maxAdd : ownedUnits;
    const chosen = Math.max(0, Math.floor(maxUnits * fraction));
    setRawInput(String(chosen));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onExecute(action, parsedUnits);
    if (!res.ok) {
      setFeedback({ kind: 'error', message: res.error ?? 'Could not complete virtual action.' });
      return;
    }
    setFeedback({
      kind: 'success',
      message:
        action === 'ADD'
          ? `Added ${parsedUnits} virtual unit${parsedUnits === 1 ? '' : 's'} of ${company.name}.`
          : `Reduced ${parsedUnits} virtual unit${parsedUnits === 1 ? '' : 's'} of ${company.name}.`,
    });
    setRawInput(action === 'ADD' ? '1' : String(Math.max(0, Math.min(1, ownedUnits - parsedUnits))));
  };

  return (
    <div className="rounded-2xl border border-line bg-card p-6 soft-shadow">
      <div className="mb-4">
        <p className="text-xs text-muted">Virtual simulation action · No real money</p>
        <h3 className="mt-1 font-display text-lg font-semibold text-ink">Adjust Virtual Units</h3>
      </div>

      {/* Mode toggle */}
      <div
        role="tablist"
        aria-label="Simulation action mode"
        className="grid grid-cols-2 gap-1 rounded-lg bg-surface p-1 border border-line mb-4"
      >
        <button
          type="button"
          role="tab"
          aria-selected={action === 'ADD'}
          onClick={() => {
            setAction('ADD');
            setFeedback(null);
            setRawInput('1');
          }}
          className={`rounded-md py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            action === 'ADD' ? 'bg-accent text-white' : 'text-muted hover:text-ink'
          }`}
        >
          Add Virtual Units
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={action === 'REDUCE'}
          onClick={() => {
            setAction('REDUCE');
            setFeedback(null);
            setRawInput(ownedUnits > 0 ? '1' : '0');
          }}
          className={`rounded-md py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            action === 'REDUCE' ? 'bg-accent text-white' : 'text-muted hover:text-ink'
          }`}
        >
          Reduce Virtual Units
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted">Available virtual balance</span>
          <span className="font-mono text-ink tabular-nums">
            {formatCredits(virtualCredits, true)} SIM
          </span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted">Currently held in {company.simCode}</span>
          <span className="font-mono text-ink tabular-nums">{ownedUnits} units</span>
        </div>

        <div>
          <label htmlFor={`units-input-${company.id}`} className="block text-xs font-medium text-muted mb-1.5">
            Virtual unit quantity
          </label>
          <input
            id={`units-input-${company.id}`}
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={rawInput}
            onChange={(e) => {
              setRawInput(e.target.value);
              setFeedback(null);
            }}
            className="w-full rounded-lg border border-line bg-app px-3.5 py-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent-light focus:outline-none"
          />
          <div className="mt-2 grid grid-cols-4 gap-2">
            {[0.1, 0.25, 0.5, 1].map((frac) => (
              <button
                key={frac}
                type="button"
                onClick={() => applyFraction(frac)}
                className="rounded-md border border-line bg-surface py-1.5 text-xs font-medium text-muted hover:text-ink hover:border-accent-light transition-colors whitespace-nowrap"
              >
                {frac === 1 ? 'Max' : `${Math.round(frac * 100)}%`}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-line pt-3 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted">Simulated unit value</span>
            <span className="font-mono text-ink tabular-nums">
              {formatUnitValue(company.currentValue)} SIM
            </span>
          </div>
          <div className="flex items-center justify-between text-sm font-medium">
            <span className="text-ink">
              {action === 'ADD' ? 'Virtual credits to allocate' : 'Virtual credits returned'}
            </span>
            <span className="font-mono text-ink tabular-nums">
              {formatCredits(preview.totalCredits, true)} SIM
            </span>
          </div>
        </div>

        {!preview.valid && rawInput !== '' && rawInput !== '0' && (
          <p role="alert" className="flex items-start gap-2 text-xs text-loss">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{preview.error}</span>
          </p>
        )}

        {feedback && (
          <p
            role={feedback.kind === 'error' ? 'alert' : 'status'}
            className={`flex items-start gap-2 text-xs ${
              feedback.kind === 'error' ? 'text-loss' : 'text-gain'
            }`}
          >
            {feedback.kind === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </p>
        )}

        <button
          type="submit"
          disabled={!preview.valid}
          className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-light disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {action === 'ADD' ? 'Add Virtual Units' : 'Reduce Virtual Units'}
        </button>
      </form>
    </div>
  );
};
