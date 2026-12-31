import React from 'react';

interface SimulationBannerProps {
  compact?: boolean;
}

export const SimulationBanner: React.FC<SimulationBannerProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <p className="text-xs text-muted whitespace-nowrap truncate">
        Fictional market · Simulated values · No real money
      </p>
    );
  }
  return (
    <div className="border-b border-line bg-card/80 px-4 py-2 text-center text-xs text-muted">
      Fictional market · Simulated values · No real-money trading · No financial advice
    </div>
  );
};
