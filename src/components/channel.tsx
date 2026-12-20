import { CircleAlert, TriangleAlert } from './icons';
import { APP_OF, connectUrl, type Channel } from '../lib/api';
import { timeAgo, titleCase } from '../lib/format';
import { useDisconnect } from '../lib/queries';
import { Modal, PLATFORM_NAME, Spinner, Tag } from './ui';

export function DisconnectModal({ channel, onClose, onDone }: { channel: Channel; onClose: () => void; onDone?: () => void }) {
  const disconnect = useDisconnect();
  return (
    <Modal
      title={`Disconnect ${channel.displayName}?`}
      onClose={onClose}
      footer={
        <>
          <button className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn danger-fill"
            disabled={disconnect.isPending}
            onClick={() => disconnect.mutate(channel, { onSuccess: () => (onClose(), onDone?.()) })}
          >
            {disconnect.isPending ? <Spinner /> : 'Disconnect'}
          </button>
        </>
      }
    >
      <div className="mb">
        <p>
          Headquarter stops reading this {PLATFORM_NAME[channel.platform]} account and deletes its saved access right away.
          Nothing changes on {PLATFORM_NAME[channel.platform]} itself.
        </p>
        {channel.platform === 'FACEBOOK' && (
          <p>An Instagram account linked to this Page is reached through it, so it will be disconnected too.</p>
        )}
      </div>
    </Modal>
  );
}

/** One plain sentence about what's wrong with an account, or null when it's fine. */
export function channelProblem(channel: Channel): { tone: 'warn' | 'bad'; title: string; text: string; reconnect?: boolean } | null {
  if (channel.status === 'NEEDS_RECONNECT')
    return {
      tone: 'warn',
      title: 'Access expired',
      text: `${channel.platform === 'INSTAGRAM' ? 'Instagram' : 'Meta'} asked us to log in again.${channel.lastSyncedAt ? ` Showing data from ${timeAgo(channel.lastSyncedAt)}.` : ''}`,
      reconnect: true,
    };
  if (channel.lastError && !channel.lastSyncedAt)
    return {
      tone: 'bad',
      title: "Couldn't load this account yet",
      text: channel.lastError.startsWith('RATE_LIMIT') ? 'Meta is busy. Try Refresh in a few minutes.' : channel.lastError,
    };
  if (channel.status === 'ERROR' || channel.lastError)
    return {
      tone: 'bad',
      title: 'Last refresh failed',
      text: channel.lastError?.startsWith('RATE_LIMIT')
        ? 'Meta is busy right now. Showing saved data. Try again in a few minutes.'
        : `Showing saved data from ${timeAgo(channel.lastSyncedAt)}.`,
    };
  return null;
}

export function ProblemBanner({ channel }: { channel: Channel }) {
  const p = channelProblem(channel);
  if (!p) return null;
  return (
    <div className={`banner${p.tone === 'bad' ? ' bad' : ''}`}>
      {p.tone === 'bad' ? <CircleAlert /> : <TriangleAlert />}
      <div className="body">
        <b>{p.title}</b>
        {p.text}
      </div>
      {p.reconnect && (
        <a className="btn sm" href={connectUrl(APP_OF[channel.platform])}>
          Reconnect
        </a>
      )}
    </div>
  );
}

export function QualityTag({ rating }: { rating: string | null | undefined }) {
  const r = (rating ?? '').toUpperCase();
  const tone = r === 'GREEN' ? 'good' : r === 'YELLOW' ? 'warn' : r === 'RED' ? 'bad' : 'grey';
  return <Tag tone={tone}>{r ? titleCase(r) : 'Unknown'}</Tag>;
}

export function NameStatusTag({ status }: { status: string | null | undefined }) {
  const s = (status ?? '').toUpperCase();
  const tone = s === 'APPROVED' ? 'good' : s.includes('DECLINED') ? 'bad' : s ? 'warn' : 'grey';
  return <Tag tone={tone}>{s ? titleCase(s) : 'Unknown'}</Tag>;
}
