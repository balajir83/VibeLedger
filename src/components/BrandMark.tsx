import { useState } from 'react';
import { VIBELEDGER_LOGO_URL } from '../data/initialData';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-8 h-8' }: BrandMarkProps) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className={`${className} rounded bg-light-primary text-light-on-primary border border-light-outline-variant flex items-center justify-center shrink-0`}
        aria-label="VibeLedger logo"
      >
        <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" aria-hidden="true">
          <rect x="4" y="6" width="24" height="20" rx="4" stroke="currentColor" strokeWidth="2.2" />
          <path d="M9 13H23M9 18H17" stroke="#D3F4E2" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="21.5" cy="18.5" r="2.2" fill="#0F6B43" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={VIBELEDGER_LOGO_URL}
      alt="VibeLedger logo"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${className} rounded object-cover shrink-0 border border-light-outline-variant`}
    />
  );
}
