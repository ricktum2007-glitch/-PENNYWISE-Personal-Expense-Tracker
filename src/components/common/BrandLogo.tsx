import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  darkBg?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, darkBg = true }) => {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#16A36A] text-white shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M6.5 18V6.5H12.2C14.8 6.5 16.5 8 16.5 10.3C16.5 12.6 14.8 14.1 12.2 14.1H6.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 14.1L17.5 18"
            stroke="#E8F7EF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="17.5" cy="7.5" r="1.75" fill="#E8F7EF" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div
            className={`text-base font-bold tracking-tight leading-tight whitespace-nowrap ${
              darkBg ? 'text-white' : 'text-[#14213D] dark:text-white'
            }`}
          >
            PENNYWISE
          </div>
          <div
            className={`text-[11px] leading-tight mt-0.5 truncate ${
              darkBg ? 'text-slate-300' : 'text-[#64748B] dark:text-slate-400'
            }`}
          >
            Spend Smarter. Save Better.
          </div>
        </div>
      )}
    </div>
  );
};
