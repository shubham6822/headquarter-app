import { useId } from 'react';

/**
 * The HQ mark: a market-stall awning over "HQ", for sellers whose shop runs from here.
 * Same drawing as public/logo.svg and public/favicon.svg.
 */
export function LogoMark({ size = 32, onAccent = false }: { size?: number; /** Dark body for marigold backgrounds. */ onAccent?: boolean }) {
  const clip = useId();
  const body = onAccent ? '#1F1A14' : '#FFB627';
  const ink = onAccent ? '#FFB627' : '#1F1A14';
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <clipPath id={clip}>
          <path d="M4 16v-4a8 8 0 0 1 8-8h40a8 8 0 0 1 8 8v4a7 7 0 0 1-14 0a7 7 0 0 1-14 0a7 7 0 0 1-14 0a7 7 0 0 1-14 0z" />
        </clipPath>
      </defs>
      <rect x="4" y="12" width="56" height="48" rx="14" fill={body} />
      <g clipPath={`url(#${clip})`}>
        <rect x="0" y="0" width="64" height="30" fill="#FFF3DC" />
        <rect x="4" y="0" width="14" height="30" fill="#F25C3C" />
        <rect x="32" y="0" width="14" height="30" fill="#F25C3C" />
      </g>
      <g fill="none" stroke={ink} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 33v18M23 33v18M13 42h10" />
        <circle cx="40" cy="42" r="8.5" />
        <path d="M44 47l6 6.5" />
      </g>
    </svg>
  );
}

/** Mark plus the product name. */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <>
      <LogoMark size={size} />
      Headquarter
    </>
  );
}
