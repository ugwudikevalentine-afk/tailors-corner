import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export interface EmblemProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark' | 'gold' | 'plum';
  light?: boolean;
}

export function Emblem({
  className = '',
  size = 'md',
  variant = 'dark',
  light = false,
}: EmblemProps) {
  const [imgError, setImgError] = useState(false);

  const heights = {
    sm: 'h-8',
    md: 'h-10 sm:h-11',
    lg: 'h-12 sm:h-14',
    xl: 'h-16 sm:h-20',
  };

  const isLight = light || variant === 'light';

  if (!imgError) {
    return (
      <img
        src="/logo.png"
        alt="The Tailors' Corner Emblem"
        onError={() => setImgError(true)}
        className={`${heights[size] || 'h-10 sm:h-11'} w-auto object-contain rounded-lg transition-transform duration-200 group-hover:scale-105 shrink-0 ${className}`}
      />
    );
  }

  // Fallback vector crest if image fails to load
  return (
    <div
      className={`w-10 h-10 rounded-xl bg-[#3E114D] border border-[#D4AF37]/50 flex items-center justify-center shadow-sm shrink-0 ${className}`}
    >
      <svg
        className={`w-5 h-5 ${isLight ? 'text-[#EAC765]' : 'text-[#EAC765]'}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="6" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <line x1="20" y1="4" x2="8.12" y2="15.88" />
        <line x1="14.47" y1="14.48" x2="20" y2="20" />
        <line x1="8.12" y1="8.12" x2="12" y2="12" />
      </svg>
    </div>
  );
}

export interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'gold' | 'plum';
  light?: boolean;
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSlogan?: boolean;
  showTagline?: boolean;
  showText?: boolean;
  iconOnly?: boolean;
  to?: string;
}

export function Logo({
  className = '',
  variant = 'dark',
  light = false,
  compact = false,
  size = 'md',
  showSlogan = true,
  showTagline,
  showText = true,
  iconOnly = false,
  to,
}: LogoProps) {
  const isLight = light || variant === 'light';
  const effectiveSize = compact ? 'sm' : size;
  const displayTagline = !compact && (showTagline !== undefined ? showTagline : showSlogan);

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base sm:text-lg',
    lg: 'text-xl sm:text-2xl',
    xl: 'text-2xl sm:text-3xl',
  };

  const content = (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none group ${className}`}>
      <Emblem size={effectiveSize} variant={variant} light={isLight} />

      {showText && !iconOnly && (
        <div className="flex flex-col leading-tight text-left">
          <span
            className={`font-serif tracking-tight font-bold transition-colors ${
              textSizes[effectiveSize] || 'text-base sm:text-lg'
            } ${isLight ? 'text-white' : 'text-[#22062C]'}`}
          >
            The Tailors&apos; Corner
          </span>
          {displayTagline && (
            <span
              className={`text-[9px] sm:text-[10px] uppercase font-semibold tracking-widest ${
                isLight ? 'text-[#EAC765]' : 'text-[#D4AF37]'
              }`}
            >
              Perfect Fit · Tall &amp; All
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="inline-flex items-center focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}

export default Logo;