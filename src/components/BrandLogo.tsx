import React from 'react';

const LOGO_SRC = '/assets/aistudio/mail.google_5df85d26.png';

interface BrandLogoProps {
  compact?: boolean;
  variant?: 'horizontal' | 'full';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  variant = 'horizontal',
  className = '',
}) => {
  if (variant === 'full') {
    return (
      <img
        src={LOGO_SRC}
        alt="TRADE-O-PHOBIA — A fictional market. A world of decisions."
        className={`w-auto object-contain brightness-[1.06] contrast-[1.08] mix-blend-multiply select-none ${className}`}
      />
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${className}`}>
      <span
        aria-hidden="true"
        className={`relative overflow-hidden shrink-0 ${compact ? 'w-9 h-7' : 'w-10 h-8'}`}
      >
        <img
          src={LOGO_SRC}
          alt=""
          className="absolute left-1/2 -translate-x-1/2 -top-[28%] h-[190%] w-auto max-w-none brightness-[1.06] contrast-[1.08] mix-blend-multiply pointer-events-none select-none"
        />
      </span>
      <span
        className={`font-display font-semibold tracking-tight text-ink ${
          compact ? 'text-[15px]' : 'text-lg'
        }`}
      >
        TRADE-O-PHOBIA
      </span>
    </span>
  );
};
