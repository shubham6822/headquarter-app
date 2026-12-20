export function compact(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1e4) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}k`;
  return n.toLocaleString('en-IN');
}

export function full(n: number | null | undefined): string {
  return n === null || n === undefined ? '—' : n.toLocaleString('en-IN');
}

export function timeAgo(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return 'never';
  const s = Math.round((now - new Date(iso).getTime()) / 1000);
  if (s < 45) return 'just now';
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  const d = Math.round(s / 86400);
  if (d < 7) return `${d} day${d === 1 ? '' : 's'} ago`;
  if (d < 30) return `${Math.round(d / 7)} week${Math.round(d / 7) === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function initials(name: string | null | undefined): string {
  const parts = (name ?? '?').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '?') + (parts[1]?.[0] ?? '')).toUpperCase();
}

export function titleCase(v: string | null | undefined): string {
  if (!v) return '—';
  return v
    .toLowerCase()
    .split(/[_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/** TIER_1K → "1K", TIER_UNLIMITED → "Unlimited" */
export function messagingLimit(tier: string | null | undefined): { label: string; perDay: number | null } {
  switch (tier) {
    case 'TIER_50':
      return { label: '50', perDay: 50 };
    case 'TIER_250':
      return { label: '250', perDay: 250 };
    case 'TIER_1K':
      return { label: '1K', perDay: 1000 };
    case 'TIER_10K':
      return { label: '10K', perDay: 10000 };
    case 'TIER_100K':
      return { label: '100K', perDay: 100000 };
    case 'TIER_UNLIMITED':
      return { label: 'Unlimited', perDay: null };
    default:
      return { label: tier ? titleCase(tier.replace(/^TIER_/, '')) : '—', perDay: null };
  }
}

export function cleanUrl(url: string | null | undefined): string {
  return (url ?? '').replace(/^https?:\/\//, '').replace(/\/$/, '');
}

export const STALE_MS = 15 * 60 * 1000;
