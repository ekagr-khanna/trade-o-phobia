import type { FictionalIndustry } from '../types/market';

const INDUSTRY_PALETTE: Record<
  FictionalIndustry,
  { bg: string; fg: string; border: string }
> = {
  Technology: { bg: '#EEE9FF', fg: '#5438D6', border: '#DDD3FF' },
  Energy: { bg: '#E6F4F0', fg: '#11755F', border: '#CBE7DF' },
  Mobility: { bg: '#EBF0F8', fg: '#32527D', border: '#D4DFEE' },
  Healthcare: { bg: '#FCEEEF', fg: '#AE3E56', border: '#F4D5DA' },
  'Consumer Goods': { bg: '#FBF1E4', fg: '#9A5A1A', border: '#EFDCC1' },
  Manufacturing: { bg: '#EFEFF5', fg: '#4B4763', border: '#DFDCE8' },
  Agriculture: { bg: '#ECF4E6', fg: '#3F6F28', border: '#D6E7C9' },
  Infrastructure: { bg: '#F0ECE7', fg: '#5E5348', border: '#DED6CC' },
};

interface CompanyMonogramProps {
  name: string;
  industry: FictionalIndustry;
  size?: 'sm' | 'md' | 'lg';
}

export function getCompanyInitials(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function getIndustryTone(industry: FictionalIndustry) {
  return INDUSTRY_PALETTE[industry] ?? INDUSTRY_PALETTE.Technology;
}

export function CompanyMonogram({ name, industry, size = 'md' }: CompanyMonogramProps) {
  const tone = getIndustryTone(industry);
  const sizeClass =
    size === 'sm'
      ? 'w-9 h-9 text-xs rounded-xl'
      : size === 'lg'
        ? 'w-14 h-14 text-lg rounded-2xl'
        : 'w-11 h-11 text-sm rounded-xl';

  return (
    <div
      className={`${sizeClass} font-display font-semibold flex items-center justify-center shrink-0 border select-none`}
      style={{
        backgroundColor: tone.bg,
        color: tone.fg,
        borderColor: tone.border,
      }}
      aria-hidden="true"
    >
      {getCompanyInitials(name)}
    </div>
  );
}
