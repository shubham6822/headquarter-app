import { Link } from 'react-router';
import { ArrowRight, CircleAlert, RefreshCw, TriangleAlert } from '../components/icons';
import { APP_OF, connectUrl, type Channel, type Overview, type Post } from '../lib/api';
import { compact, messagingLimit, timeAgo, titleCase } from '../lib/format';
import { primaryOf, useMe, useOverview, useRefreshAll } from '../lib/queries';
import { Avatar, PlatformIcon, PLATFORM_NAME, Spinner, Tag } from '../components/ui';
import { PostTile } from '../components/media';
import { channelProblem } from '../components/channel';

export function DashboardPage() {
  const overview = useOverview();
  const me = useMe();
  const refreshAll = useRefreshAll();

  if (overview.isPending) return <Skeleton />;
  if (overview.isError) return <div className="err">Couldn't load your accounts: {overview.error.message}</div>;

  const data = overview.data;
  const title = me.data?.workspace.name ?? 'Dashboard';
  if (!data.channels.length) return <Welcome title={title} />;

  const lastSync = data.channels
    .map((c) => c.lastSyncedAt)
    .filter(Boolean)
    .sort()
    .at(-1);

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{title}</h1>
          <div className="sub">Updated {timeAgo(lastSync)}</div>
        </div>
        <div className="acts">
          <button className="btn" onClick={() => refreshAll.mutate(false)} disabled={refreshAll.isPending}>
            {refreshAll.isPending ? <Spinner /> : <RefreshCw />}
            {refreshAll.isPending ? 'Refreshing' : 'Refresh all'}
          </button>
        </div>
      </div>

      <Attention data={data} />
      <Stats data={data} />

      <div className="dash">
        <LatestPosts channels={data.channels} />
        <Accounts channels={data.channels} />
      </div>
    </>
  );
}

/* ---------- nothing connected yet ---------- */

function Welcome({ title }: { title: string }) {
  return (
    <>
      <div className="pagehead">
        <h1>{title}</h1>
      </div>
      <div className="welcome">
        <div>
          <h2>Bring your shop's social accounts here</h2>
          <p>
            Connect Instagram, Facebook or WhatsApp, any one or all three, then see followers, posts and account health on
            this page.
          </p>
          <div className="acts">
            <Link className="btn primary lg" to="/integrations">
              Connect accounts <ArrowRight />
            </Link>
          </div>
        </div>
        <div className="art" aria-hidden>
          <AccountStack />
        </div>
      </div>
    </>
  );
}

/** Three account cards stacked like price tags on a stall. Used on the welcome screen and login. */
export function AccountStack() {
  return (
    <div className="stack">
      <div className="s s1">
        <PlatformIcon platform="INSTAGRAM" />
        <div>
          <b>Instagram</b>
          <small>Followers and posts</small>
        </div>
        <Tag tone="good">Ready</Tag>
      </div>
      <div className="s s2">
        <PlatformIcon platform="FACEBOOK" />
        <div>
          <b>Facebook Page</b>
          <small>Likes and posts</small>
        </div>
        <Tag tone="good">Ready</Tag>
      </div>
      <div className="s s3">
        <PlatformIcon platform="WHATSAPP" />
        <div>
          <b>WhatsApp</b>
          <small>Quality and limits</small>
        </div>
        <Tag tone="good">Ready</Tag>
      </div>
    </div>
  );
}

/* ---------- things that need the seller ---------- */

function Attention({ data }: { data: Overview }) {
  const rows: { key: string; bad?: boolean; title: string; text: string; href?: string; to?: string; action: string }[] = [];
  for (const conn of data.connections) {
    if (!conn.reconnectSoon) continue;
    const ig = conn.kind === 'INSTAGRAM';
    // Facebook Login covers Pages and WhatsApp: reconnect whichever this login brought in.
    const first = data.channels.find((c) => c.connectionId === conn.id);
    rows.push({
      key: conn.id,
      title: `${ig ? 'Instagram' : 'Facebook'} login${conn.name ? ` (${conn.name})` : ''} expires soon.`,
      text: ` Reconnect before ${new Date(conn.tokenExpiresAt!).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} to keep data updating`,
      href: connectUrl(first ? APP_OF[first.platform] : ig ? 'instagram' : 'facebook'),
      action: 'Reconnect',
    });
  }
  for (const ch of data.channels) {
    const p = channelProblem(ch);
    if (p)
      rows.push({
        key: ch.id,
        bad: p.tone === 'bad',
        title: `${ch.displayName}: ${p.title}.`,
        text: ` ${p.text}`,
        ...(p.reconnect ? { href: connectUrl(APP_OF[ch.platform]), action: 'Reconnect' } : { to: `/accounts/${ch.id}`, action: 'Open' }),
      });
  }
  if (!rows.length) return null;
  return (
    <div className="attention">
      {rows.map((r) => (
        <div key={r.key} className={`row${r.bad ? ' bad' : ''}`}>
          {r.bad ? <CircleAlert /> : <TriangleAlert />}
          <div className="t">
            <b>{r.title}</b>
            <span>{r.text}</span>
          </div>
          {r.href ? (
            <a className="btn sm" href={r.href}>
              {r.action}
            </a>
          ) : (
            <Link className="btn sm" to={r.to!}>
              {r.action}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}

/* ---------- headline numbers ---------- */

function Stats({ data }: { data: Overview }) {
  const ig = primaryOf(data.channels, 'INSTAGRAM');
  const fb = primaryOf(data.channels, 'FACEBOOK');
  const wa = primaryOf(data.channels, 'WHATSAPP');
  const cards: { key: string; platform: Channel['platform']; label: string; fig: string; meta: string; to: string }[] = [];
  if (ig?.platform === 'INSTAGRAM' && ig.profile)
    cards.push(
      { key: 'igf', platform: 'INSTAGRAM', label: 'Instagram followers', fig: compact(ig.profile.followers), meta: `@${ig.profile.username}`, to: `/accounts/${ig.id}` },
      { key: 'igp', platform: 'INSTAGRAM', label: 'Instagram posts', fig: compact(ig.profile.mediaCount), meta: `Following ${compact(ig.profile.following)}`, to: `/accounts/${ig.id}` },
    );
  if (fb?.platform === 'FACEBOOK' && fb.profile)
    cards.push({ key: 'fbf', platform: 'FACEBOOK', label: 'Facebook followers', fig: compact(fb.profile.followers), meta: `${compact(fb.profile.likes)} Page likes`, to: `/accounts/${fb.id}` });
  if (wa?.platform === 'WHATSAPP' && wa.profile) {
    const limit = messagingLimit(wa.profile.phone.messagingLimitTier);
    cards.push({
      key: 'wal',
      platform: 'WHATSAPP',
      label: 'WhatsApp daily limit',
      fig: limit.label,
      meta: `Quality ${titleCase(wa.profile.phone.qualityRating).toLowerCase()}`,
      to: `/accounts/${wa.id}`,
    });
  }
  if (!cards.length) return null;
  return (
    <div className="statrow">
      {cards.map((c) => (
        <Link key={c.key} className="stat" to={c.to}>
          <div className="lbl">
            <PlatformIcon platform={c.platform} size={20} />
            {c.label}
          </div>
          <div className="fig">{c.fig}</div>
          <div className="meta">{c.meta}</div>
        </Link>
      ))}
    </div>
  );
}

/* ---------- latest posts across accounts ---------- */

function LatestPosts({ channels }: { channels: Channel[] }) {
  const posts: { post: Post; channel: Channel }[] = channels
    .filter((c) => c.isPrimary && c.status !== 'NEEDS_RECONNECT')
    .flatMap((channel) => channel.recentPosts.filter((p) => p.mediaUrl).map((post) => ({ post, channel })))
    .sort((a, b) => (b.post.postedAt ?? '').localeCompare(a.post.postedAt ?? ''))
    .slice(0, 8);
  return (
    <section className="panel">
      <div className="section-title">
        <h2>Latest posts</h2>
        <span>{[...new Set(posts.map((p) => PLATFORM_NAME[p.channel.platform]))].join(' and ')}</span>
      </div>
      {posts.length ? (
        <div className="postgrid">
          {posts.map(({ post, channel }) => (
            <div key={post.id} className="postcell">
              <PostTile post={post} onOpen={() => post.permalink && window.open(post.permalink, '_blank', 'noopener')} />
              <span className="src">
                <PlatformIcon platform={channel.platform} size={20} />
              </span>
              <span className="when">{timeAgo(post.postedAt)}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="muted" style={{ margin: 0 }}>
          No posts with pictures yet.
        </p>
      )}
    </section>
  );
}

/* ---------- account ledger ---------- */

function Accounts({ channels }: { channels: Channel[] }) {
  return (
    <section className="panel">
      <div className="section-title">
        <h2>Accounts</h2>
        <span className="num">{channels.length} connected</span>
      </div>
      <ul className="ledger">
        {channels.map((ch) => (
          <li key={ch.id}>
            <Link to={`/accounts/${ch.id}`}>
              <Avatar name={ch.displayName} src={ch.pictureUrl} size={36} />
              <span className="who">
                <span className="nm">{ch.displayName}</span>
                <span className="hd">
                  {PLATFORM_NAME[ch.platform]}
                  {ch.handle ? ` · ${ch.platform === 'INSTAGRAM' ? '@' : ''}${ch.handle}` : ''}
                </span>
              </span>
              <span className="lead" />
              <Figure channel={ch} />
            </Link>
          </li>
        ))}
      </ul>
      <Link className="linkbtn more" to="/integrations">
        Manage in Integrations <ArrowRight />
      </Link>
    </section>
  );
}

function Figure({ channel }: { channel: Channel }) {
  if (channel.status === 'NEEDS_RECONNECT') return <Tag tone="warn">Reconnect</Tag>;
  if (channel.lastError && !channel.lastSyncedAt) return <Tag tone="bad">Not loaded</Tag>;
  if (channel.platform === 'WHATSAPP') {
    const l = messagingLimit(channel.profile?.phone.messagingLimitTier);
    return (
      <span className="fig">
        {l.label}
        <small>per day</small>
      </span>
    );
  }
  return (
    <span className="fig">
      {compact(channel.profile?.followers)}
      <small>followers</small>
    </span>
  );
}

function Skeleton() {
  return (
    <>
      <div className="pagehead">
        <div className="sk" style={{ height: 36, width: 240 }} />
      </div>
      <div className="statrow">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="stat">
            <div className="sk" style={{ height: 16, width: '60%' }} />
            <div className="sk" style={{ height: 32, width: '40%', margin: '16px 0 8px' }} />
            <div className="sk" style={{ height: 12, width: '50%' }} />
          </div>
        ))}
      </div>
      <div className="dash">
        <div className="panel">
          <div className="postgrid">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="sk" style={{ aspectRatio: '1/1', borderRadius: 12 }} />
            ))}
          </div>
        </div>
        <div className="panel">
          {[0, 1, 2].map((i) => (
            <div key={i} className="sk" style={{ height: 36, marginBottom: 16 }} />
          ))}
        </div>
      </div>
    </>
  );
}
