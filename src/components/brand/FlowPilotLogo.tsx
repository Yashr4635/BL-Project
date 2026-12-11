import React from 'react';

interface FlowPilotLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md';
  showBadge?: boolean;
}

export const FlowPilotLogo: React.FC<FlowPilotLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showBadge = false,
}) => {
  const textClass = variant === 'light' ? 'text-white' : 'text-pine';
  const dim = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={dim}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="8"
          fill={variant === 'light' ? '#1E3F3B' : '#142C29'}
        />
        <path d="M9 12.5L16.5 18L9 23.5V12.5Z" fill="#D4F5A5" />
        <path
          d="M18 12.5L27 18L18 23.5V19.6L21.5 18L18 16.4V12.5Z"
          fill="#79BDA7"
        />
        <circle cx="26.5" cy="18" r="2" fill="#D4F5A5" />
      </svg>
      <span className="flex items-center gap-2">
        <span
          className={`font-semibold tracking-tight ${
            size === 'sm' ? 'text-base' : 'text-lg'
          } ${textClass}`}
        >
          FlowPilot <span className="font-medium text-teal-brand">AI</span>
        </span>
        {showBadge && (
          <span
            className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
              variant === 'light'
                ? 'border-teal-brand/30 bg-teal-brand/15 text-lime-brand'
                : 'border-pine/20 bg-ivory text-pine'
            }`}
          >
            Demo
          </span>
        )}
      </span>
    </span>
  );
};
