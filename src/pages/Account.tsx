import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, ArrowUpRight, Heart, Megaphone, MessageCircle, RefreshCw, Share2, X } from '../components/icons';
import { ApiError, type Channel, type Post } from '../lib/api';
import { cleanUrl, compact, full, messagingLimit, timeAgo, titleCase } from '../lib/format';
import { useChannel, useRefreshChannel } from '../lib/queries';
import { Avatar, Modal, PlatformIcon, Spinner, StatusTag } from '../components/ui';
import { PostImage, PostTile } from '../components/media';
import { DisconnectModal, NameStatusTag, ProblemBanner, QualityTag } from '../components/channel';

export function AccountPage() {
  const { id = '' } = useParams();
  const q = useChannel(id);

  if (q.isPending)
    return (
      <div className="center">
        <Spinner size={22} />
      </div>
    );
  if (q.isError)
    return (
      <>
        <Back />
        <div className="err">
          {q.error instanceof ApiError && q.error.status === 404 ? 'This account is no longer connected.' : q.error.message}
        </div>
      </>
    );

  const ch = q.data;
  return (
    <>
      <Back />
      <ProblemBanner channel={ch} />
      {ch.platform === 'INSTAGRAM' && <Instagram channel={ch} />}
      {ch.platform === 'FACEBOOK' && <Facebook channel={ch} />}
      {ch.platform === 'WHATSAPP' && <WhatsApp channel={ch} />}
    </>
  );
}

const Back = () => (
  <Link className="back" to="/dashboard">
    <ArrowLeft /> Dashboard
  </Link>
);

function Actions({ channel, openLabel, openUrl, column }: { channel: Channel; openLabel: string; openUrl: string | null; column?: boolean }) {
  const refresh = useRefreshChannel();
  const [confirm, setConfirm] = useState(false);
  const navigate = useNavigate();
  return (
    <div className={column ? 'actions' : 'actrow'}>
      <button className="btn" onClick={() => refresh.mutate(channel.id)} disabled={refresh.isPending}>
        {refresh.isPending ? <Spinner /> : <RefreshCw />}
        {refresh.isPending ? 'Refreshing' : 'Refresh'}
      </button>
      {openUrl && (
        <a className="btn" href={openUrl} target="_blank" rel="noopener noreferrer">
          {openLabel} <ArrowUpRight />
        </a>
      )}
      <button className="btn ghost danger" onClick={() => setConfirm(true)}>
        Disconnect
      </button>
      {column && <small>Updated {timeAgo(channel.lastSyncedAt)}</small>}
      {confirm && <DisconnectModal channel={channel} onClose={() => setConfirm(false)} onDone={() => navigate('/dashboard')} />}
    </div>
  );
}

/* ---------- Instagram ---------- */

function Instagram({ channel }: { channel: Extract<Channel, { platform: 'INSTAGRAM' }> }) {
  const p = channel.profile;
  const [open, setOpen] = useState<Post | null>(null);
  const username = p?.username ?? channel.handle ?? '';
  return (
    <>
      <div className="profile">
        <Avatar name={channel.displayName} src={channel.pictureUrl} big ring="INSTAGRAM" />
        <div>
          <h2>
            {p?.name ?? channel.displayName} <StatusTag status={channel.status} />
          </h2>
          {username && <div className="handle">@{username}</div>}
          <div className="pstats">
            <div>
              <b>{full(p?.mediaCount)}</b>
              <span>posts</span>
            </div>
            <div>
              <b>{full(p?.followers)}</b>
              <span>followers</span>
            </div>
            <div>
              <b>{full(p?.following)}</b>
              <span>following</span>
            </div>
          </div>
          {p?.biography && <p className="bio">{p.biography}</p>}
          {p?.website && (
            <a href={p.website} target="_blank" rel="noopener noreferrer">
              {cleanUrl(p.website)}
            </a>
          )}
        </div>
        <Actions channel={channel} column openLabel="Open in Instagram" openUrl={username ? `https://www.instagram.com/${username}/` : null} />
      </div>
      <div className="sectionhead">
        <h3>Recent posts</h3>
        <span>Last {channel.recentPosts.length}</span>
      </div>
      {channel.recentPosts.length ? (
        <div className="grid4">
          {channel.recentPosts.map((post) => (
            <PostTile key={post.id} post={post} onOpen={() => setOpen(post)} />
          ))}
        </div>
      ) : (
        <p className="muted">No posts yet.</p>
      )}
      {open && <PostModal post={open} username={username} onClose={() => setOpen(null)} />}
    </>
  );
}

function PostModal({ post, username, onClose }: { post: Post; username: string; onClose: () => void }) {
  const kind = post.mediaType === 'VIDEO' ? 'Reel' : post.mediaType === 'CAROUSEL_ALBUM' ? 'Carousel' : 'Photo';
  return (
    <Modal onClose={onClose} wide>
      <div className="postview">
        <div className="img photo">
          <PostImage post={post} />
        </div>
        <div className="txt">
          <div className="hdr">
            <div className="u">
              <Avatar name={username} />
              <div>
                <b>@{username}</b>
                <small>
                  {timeAgo(post.postedAt)} · {kind}
                </small>
              </div>
            </div>
            <button className="btn ghost icon" onClick={onClose} aria-label="Close">
              <X />
            </button>
          </div>
          <div style={{ whiteSpace: 'pre-line' }}>{post.caption}</div>
          <div className="counts">
            <span>
              <b>{full(post.likes)}</b> <span className="muted">likes</span>
            </span>
            <span>
              <b>{full(post.comments)}</b> <span className="muted">comments</span>
            </span>
          </div>
          {post.permalink && (
            <a className="btn" href={post.permalink} target="_blank" rel="noopener noreferrer">
              Open on Instagram <ArrowUpRight />
            </a>
          )}
          <small className="muted">Replying to comments comes in the next phase</small>
        </div>
      </div>
    </Modal>
  );
}

/* ---------- Facebook ---------- */

function Facebook({ channel }: { channel: Extract<Channel, { platform: 'FACEBOOK' }> }) {
  const p = channel.profile;
  return (
    <>
      <div className="fbhead">
        <div className="cover" />
        <div className="in">
          <Avatar name={channel.displayName} src={channel.pictureUrl} big ring="FACEBOOK" />
          <div className="meta">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {channel.displayName} <StatusTag status={channel.status} />
            </h2>
            <div className="muted">
              {[p?.category, cleanUrl(p?.link)].filter(Boolean).join(' · ')}
            </div>
            <div className="pstats" style={{ margin: '12px 0 0' }}>
              <div>
                <b>{full(p?.followers)}</b>
                <span>followers</span>
              </div>
              <div>
                <b>{full(p?.likes)}</b>
                <span>Page likes</span>
              </div>
            </div>
          </div>
          <Actions channel={channel} openLabel="Open in Facebook" openUrl={p?.link ?? null} />
        </div>
      </div>
      <div className="two-col">
        <div className="panel">
          <h3>About</h3>
          <ul className="info">
            <li>
              <span>About</span>
              {p?.about ?? '—'}
            </li>
            <li>
              <span>Category</span>
              {p?.category ?? '—'}
            </li>
            <li>
              <span>Website</span>
              {p?.website ? (
                <a href={p.website} target="_blank" rel="noopener noreferrer">
                  {cleanUrl(p.website)}
                </a>
              ) : (
                '—'
              )}
            </li>
            <li>
              <span>Updated</span>
              {timeAgo(channel.lastSyncedAt)}
            </li>
          </ul>
        </div>
        <div>
          <div className="sectionhead">
            <h3>Recent posts</h3>
            <span>Last {channel.recentPosts.length}</span>
          </div>
          <div className="feed">
            {channel.recentPosts.map((post) => (
              <div key={post.id} className="post">
                <div className="ph">
                  <Avatar name={channel.displayName} src={channel.pictureUrl} size={36} />
                  <div>
                    <b>{channel.displayName}</b>
                    <small>{timeAgo(post.postedAt)}</small>
                  </div>
                </div>
                {post.caption && <p style={{ whiteSpace: 'pre-line' }}>{post.caption}</p>}
                {post.mediaUrl && (
                  <div className="img photo">
                    <PostImage post={post} />
                  </div>
                )}
                <div className="pf">
                  {post.likes !== null && (
                    <span>
                      <Heart /> {compact(post.likes)}
                    </span>
                  )}
                  {post.comments !== null && (
                    <span>
                      <MessageCircle /> {compact(post.comments)}
                    </span>
                  )}
                  {post.shares !== null && (
                    <span>
                      <Share2 /> {compact(post.shares)}
                    </span>
                  )}
                  {post.permalink && (
                    <a className="linkbtn" style={{ marginLeft: 'auto' }} href={post.permalink} target="_blank" rel="noopener noreferrer">
                      View on Facebook <ArrowUpRight />
                    </a>
                  )}
                </div>
              </div>
            ))}
            {!channel.recentPosts.length && <p className="muted">No posts yet.</p>}
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- WhatsApp ---------- */

function WhatsApp({ channel }: { channel: Extract<Channel, { platform: 'WHATSAPP' }> }) {
  const p = channel.profile;
  const limit = messagingLimit(p?.phone.messagingLimitTier);
  const b = p?.business;
  return (
    <>
      <div className="pagehead">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <PlatformIcon platform="WHATSAPP" size={36} />
            WhatsApp Business
          </h1>
          <div className="sub">Updated {timeAgo(channel.lastSyncedAt)}</div>
        </div>
        <Actions channel={channel} openLabel="" openUrl={null} />
      </div>
      <div className="health">
        <div className="hcard">
          <div className="lbl">Quality rating</div>
          <div className="val">
            <QualityTag rating={p?.phone.qualityRating} />
          </div>
          <p>Based on how customers react to your messages. Green means few blocks or reports.</p>
        </div>
        <div className="hcard">
          <div className="lbl">Messaging limit</div>
          <div className="val">
            {limit.label}
            {limit.perDay !== null && <small>customers a day</small>}
          </div>
          <p>How many different customers you can start a chat with in 24 hours. It grows as you send good-quality messages.</p>
        </div>
        <div className="hcard">
          <div className="lbl">Display name</div>
          <div className="val">
            <NameStatusTag status={p?.phone.nameStatus} />
          </div>
          <p>“{p?.phone.verifiedName ?? channel.displayName}” is the name customers see.</p>
        </div>
      </div>
      <div className="two-col">
        <div className="panel waprof">
          <Avatar name={channel.displayName} src={channel.pictureUrl} big ring="WHATSAPP" />
          <b>{channel.displayName}</b>
          <div className="muted">{channel.handle}</div>
          {b?.about && (
            <div className="snippet">
              {b.about}
            </div>
          )}
        </div>
        <div className="panel">
          <h3>Business profile</h3>
          <ul className="info">
            <li>
              <span>Description</span>
              {b?.description ?? '—'}
            </li>
            <li>
              <span>Category</span>
              {titleCase(b?.vertical)}
            </li>
            <li>
              <span>Email</span>
              {b?.email ?? '—'}
            </li>
            <li>
              <span>Address</span>
              {b?.address ?? '—'}
            </li>
            <li>
              <span>Website</span>
              {b?.websites.length
                ? b.websites.map((w) => (
                    <a key={w} href={w} target="_blank" rel="noopener noreferrer" style={{ display: 'block' }}>
                      {cleanUrl(w)}
                    </a>
                  ))
                : '—'}
            </li>
            <li>
              <span>WhatsApp account</span>
              {p?.wabaName ?? p?.wabaId ?? '—'}
            </li>
            <li>
              <span>Phone number ID</span>
              <span className="mono">{p?.phone.id ?? '—'}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="soon-card">
        <Megaphone />
        <div>
          <b>Coming next: WhatsApp broadcast.</b> Send a post as a WhatsApp message to customers who opted in. Your
          messaging limit above decides how many you can reach a day.
        </div>
      </div>
    </>
  );
}
