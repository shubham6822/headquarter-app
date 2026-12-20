/** Thin client for the Headquarter API (proxied at /api by Vite). Types mirror apps/api DTOs. */

export type Platform = 'INSTAGRAM' | 'FACEBOOK' | 'WHATSAPP';
export type ChannelStatus = 'ACTIVE' | 'NEEDS_RECONNECT' | 'ERROR' | 'DISCONNECTED';

export type Post = {
  id: string;
  caption: string | null;
  mediaType: string | null;
  mediaUrl: string | null;
  permalink: string | null;
  postedAt: string | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
};

export type InstagramProfile = {
  id: string;
  username: string;
  name: string | null;
  biography: string | null;
  website: string | null;
  profilePictureUrl: string | null;
  followers: number | null;
  following: number | null;
  mediaCount: number | null;
};

export type FacebookProfile = {
  id: string;
  name: string;
  category: string | null;
  about: string | null;
  website: string | null;
  link: string | null;
  pictureUrl: string | null;
  followers: number | null;
  likes: number | null;
};

export type WhatsAppProfile = {
  phone: {
    id: string;
    displayPhoneNumber: string;
    verifiedName: string | null;
    qualityRating: string | null;
    nameStatus: string | null;
    messagingLimitTier: string | null;
  };
  business: {
    about: string | null;
    address: string | null;
    description: string | null;
    email: string | null;
    profilePictureUrl: string | null;
    websites: string[];
    vertical: string | null;
  };
  wabaId: string | null;
  wabaName: string | null;
};

type ChannelBase = {
  id: string;
  connectionId: string;
  displayName: string;
  handle: string | null;
  pictureUrl: string | null;
  status: ChannelStatus;
  lastError: string | null;
  isPrimary: boolean;
  lastSyncedAt: string | null;
  recentPosts: Post[];
};

export type Channel =
  | (ChannelBase & { platform: 'INSTAGRAM'; profile: InstagramProfile | null })
  | (ChannelBase & { platform: 'FACEBOOK'; profile: FacebookProfile | null })
  | (ChannelBase & { platform: 'WHATSAPP'; profile: WhatsAppProfile | null });

export type Connection = {
  id: string;
  /** FACEBOOK: Facebook Login (Pages, WhatsApp). INSTAGRAM: Instagram Login. */
  kind: 'FACEBOOK' | 'INSTAGRAM';
  name: string | null;
  tokenExpiresAt: string | null;
  reconnectSoon: boolean;
};

export type Overview = {
  connections: Connection[];
  channels: Channel[];
};

export type Me = {
  user: { id: string; name: string; email: string };
  workspace: { id: string; name: string };
};

export type SyncResult = { channelId: string; ok: boolean; error?: string; kind?: string };

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * 864e5).toISOString();

const posts = (p: string): Post[] =>
  Array.from({ length: 6 }, (_, i) => ({
    id: `${p}-post-${i}`,
    caption: ['New arrivals are here!', 'Festive sale: 20% off', 'Behind the scenes at our shop', 'Customer favourite restocked', 'Thank you for 10k love', 'Packing orders with care'][i],
    mediaType: 'IMAGE',
    mediaUrl: `https://picsum.photos/seed/${p}${i}/600/600`,
    permalink: 'https://example.com',
    postedAt: iso(i * 3 + 1),
    likes: 120 - i * 11,
    comments: 14 - i,
    shares: 6 - (i % 4),
  }));

const base = { connectionId: 'conn-1', status: 'ACTIVE' as const, lastError: null, lastSyncedAt: iso(0) };

let db: Overview = {
  connections: [
    { id: 'conn-1', kind: 'FACEBOOK', name: 'Asha Traders', tokenExpiresAt: iso(-40), reconnectSoon: false },
  ],
  channels: [
    {
      ...base, id: 'ch-ig', platform: 'INSTAGRAM', displayName: 'Asha Traders', handle: '@ashatraders', pictureUrl: null, isPrimary: true, recentPosts: posts('ig'),
      profile: { id: 'ig1', username: 'ashatraders', name: 'Asha Traders', biography: 'Handmade textiles from Jaipur', website: 'https://example.com', profilePictureUrl: null, followers: 12840, following: 310, mediaCount: 248 },
    },
    {
      ...base, id: 'ch-fb', platform: 'FACEBOOK', displayName: 'Asha Traders', handle: null, pictureUrl: null, isPrimary: true, recentPosts: posts('fb'),
      profile: { id: 'fb1', name: 'Asha Traders', category: 'Clothing store', about: 'Handmade textiles from Jaipur', website: 'https://example.com', link: 'https://example.com', pictureUrl: null, followers: 8450, likes: 8120 },
    },
    {
      ...base, id: 'ch-wa', platform: 'WHATSAPP', displayName: 'Asha Traders', handle: '+91 98765 43210', pictureUrl: null, isPrimary: true, recentPosts: [],
      profile: {
        phone: { id: 'wa1', displayPhoneNumber: '+91 98765 43210', verifiedName: 'Asha Traders', qualityRating: 'GREEN', nameStatus: 'APPROVED', messagingLimitTier: 'TIER_1K' },
        business: { about: 'Order on WhatsApp', address: 'Jaipur, Rajasthan', description: 'Handmade textiles', email: 'hello@example.com', profilePictureUrl: null, websites: ['https://example.com'], vertical: 'RETAIL' },
        wabaId: 'waba1', wabaName: 'Asha Traders',
      },
    },
  ],
};

const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), 150));
const ok = (channelId: string): SyncResult => ({ channelId, ok: true });

/** Dummy in-memory data: no server, no auth. */
export const api = {
  me: () => wait<Me>({ user: { id: 'u1', name: 'Asha Sharma', email: 'asha@example.com' }, workspace: { id: 'w1', name: 'Asha Traders' } }),
  overview: () => wait(db),
  channel: (id: string) => {
    const c = db.channels.find((x) => x.id === id);
    return c ? wait(c) : Promise.reject(new ApiError(404, 'Account not found'));
  },
  refresh: (id: string) => wait(ok(id)),
  refreshAll: () => wait(db.channels.map((c) => ok(c.id))),
  setPrimary: async (id: string) => {
    const p = db.channels.find((c) => c.id === id)?.platform;
    db = { ...db, channels: db.channels.map((c) => (c.platform === p ? { ...c, isPrimary: c.id === id } : c)) };
  },
  disconnect: async (id: string) => {
    db = { ...db, channels: db.channels.filter((c) => c.id !== id) };
  },
  deletionStatus: (code: string) => wait({ confirmation_code: code, status: 'COMPLETED', requested_at: iso(1) }),
};

export type ConnectApp = 'instagram' | 'facebook' | 'whatsapp';

export const APP_OF: Record<Platform, ConnectApp> = {
  INSTAGRAM: 'instagram',
  FACEBOOK: 'facebook',
  WHATSAPP: 'whatsapp',
};

export const connectUrl = (app: ConnectApp) => `/integrations?demo=${app}`;
