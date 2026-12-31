import React, { useState } from 'react';
import { Layers } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  aspectClass = '',
  fallbackTitle = 'Fictional Market Scene',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-surface text-muted p-6 text-center ${aspectClass} ${className}`}
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 25%, rgba(107, 78, 255, 0.14), transparent 60%), radial-gradient(circle at 75% 75%, rgba(22, 139, 115, 0.1), transparent 55%)',
        }}
      >
        <Layers className="w-8 h-8 mb-2 text-accent" aria-hidden="true" />
        <span className="text-xs font-medium text-ink">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${aspectClass} ${className}`.trim()}
    />
  );
};
