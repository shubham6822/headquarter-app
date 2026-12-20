import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import Gmail from '@thesvg/react/gmail';
import Outlook from '@thesvg/react/microsoft-outlook';
import { ArrowRight, Mail, Plus, TriangleAlert } from '../components/icons';
import { connectUrl, type Channel, type ConnectApp, type Overview } from '../lib/api';
import { compact, messagingLimit } from '../lib/format';
import { SOCIAL_APPS, UPCOMING_APPS, type SocialApp } from '../lib/integrations';
import { useOverview, useSetPrimary } from '../lib/queries';
import { Avatar, PlatformGlyph, PlatformIcon, PLATFORM_NAME, Spinner, StatusTag, Tag, useToast } from '../components/ui';
import { DisconnectModal } from '../components/channel';

const NAME: Record<ConnectApp, string> = { instagram: 'Instagram', facebook: 'Facebook', whatsapp: 'WhatsApp' };
const NOUN: Record<ConnectApp, [string, string]> = {
  instagram: ['Instagram account', 'Instagram accounts'],
  facebook: ['Facebook Page', 'Facebook Pages'],
  whatsapp: ['WhatsApp number', 'WhatsApp numbers'],
};

/**
 * Reads the result of a login once (the API redirects here with ?connect&app&found), shows a
 * message, cleans the URL, and returns the app whose help should open, if any.
 */
function useConnectResult(): ConnectApp | null {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const app = params.get('app') as ConnectApp | null;
  const valid = app && app in NAME ? app : null;
  // Help opens when a login found nothing, or the account type was refused (personal Instagram).
  const [helpFor] = useState<ConnectApp | null>(() => {
    const c = params.get('connect');
    if (!valid) return null;
    if (c === 'ok' && params.get('found') === '0') return valid;
    if (c === 'error' && params.get('reason') === 'permission') return valid;
    return null;
  });

  // React runs effects twice in development: the ref stops a second message.
  const shownFor = useRef<string | null>(null);
  useEffect(() => {
    const c = params.get('connect');
    if (!c || shownFor.current === params.toString()) return;
    shownFor.current = params.toString();
    const name = valid ? NAME[valid] : 'Meta';
    if (c === 'ok' && valid) {
      const n = Number(params.get('found') ?? 0);
      const failed = Number(params.get('failed') ?? 0);
      const [one, many] = NOUN[valid];
      if (!n) toast(`No ${one} found`, true);
      else toast(`${n} ${n === 1 ? one : many} connected${failed ? `, ${failed} couldn't load yet` : ''}`, !!failed);
    } else if (c === 'cancelled') toast(`${name} login was cancelled. Nothing changed`);
    else if (params.get('reason') === 'config') toast(`${name} login isn't set up on the server yet`, true);
    else if (params.get('reason') !== 'permission') toast(`Couldn't connect ${name}. Please try again`, true);
    setParams({}, { replace: true });
  }, [params, setParams, toast, valid]);

  return helpFor;
}

export function IntegrationsPage() {
  const helpFor = useConnectResult();
  const overview = useOverview();

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Integrations</h1>
          <div className="sub">Connect only the apps you sell on. Each one has its own login</div>
        </div>
      </div>

      <div className="section-title">
        <h2>Social</h2>
        <span className="num">
          {overview.data ? `${new Set(overview.data.channels.map((c) => c.platform)).size} of ${SOCIAL_APPS.length} connected` : ''}
        </span>
      </div>
      {overview.isPending ? (
        <div className="panel center" style={{ minHeight: 320 }}>
          <Spinner size={22} />
        </div>
      ) : overview.isError ? (
        <div className="err">Couldn't load your accounts: {overview.error.message}</div>
      ) : (
        <div className="appcards">
          {SOCIAL_APPS.map((app) => (
            <AppCard key={app.app} app={app} data={overview.data} showHelp={helpFor === app.app} />
          ))}
        </div>
      )}

      <div className="section-title">
        <h2>Email</h2>
        <span>Customer complaints often arrive by email too</span>
      </div>
      <EmailCard />

      <div className="section-title">
        <h2>Coming soon</h2>
        <span>We'll add these next</span>
      </div>
      <div className="catalog">
        {UPCOMING_APPS.map((app) => (
          <div key={app.id} className="soon-app">
            <span className="picon" style={{ width: 32, height: 32 }}>
              <app.Logo width={32} height={32} aria-hidden />
            </span>
            <div className="t">
              <b>{app.name}</b>
              <small>{app.blurb}</small>
            </div>
            <Tag tone="grey">Soon</Tag>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------- one card per app ---------- */

function AppCard({ app, data, showHelp }: { app: SocialApp; data: Overview; showHelp: boolean }) {
  const channels = data.channels.filter((c) => c.platform === app.platform);
  const connected = channels.length > 0;
  const status = channels.find((c) => c.isPrimary)?.status ?? channels[0]?.status;
  const logins = data.connections.filter((c) => channels.some((ch) => ch.connectionId === c.id));
  const href = connectUrl(app.app);

  return (
    <section className={`appcard${connected ? ' on' : ''}`}>
      <div className="hd">
        <PlatformIcon platform={app.platform} size={48} />
        <div className="t">
          <div className="name">
            <h3>{PLATFORM_NAME[app.platform]}</h3>
            {showHelp && !connected ? <Tag tone="warn">Action needed</Tag> : <StatusTag status={status} connected={connected} />}
          </div>
          <small>{app.login}</small>
        </div>
        {connected ? (
          app.app !== 'instagram' && (
            <a className="btn" href={href}>
              <Plus /> Add or change
            </a>
          )
        ) : app.app === 'instagram' ? (
          // Instagram connect is switched off for now: the button does nothing and calls no API.
          <button type="button" className="btn primary">
            <AppGlyph app={app} /> Connect {NAME[app.app]}
          </button>
        ) : (
          <a className="btn primary" href={href}>
            <AppGlyph app={app} /> Connect {NAME[app.app]}
          </a>
        )}
      </div>

      {!connected && !showHelp && (
        <dl className="facts">
          <div>
            <dt>You'll see</dt>
            <dd>{app.shows}</dd>
          </div>
          <div>
            <dt>You need</dt>
            <dd>{app.needs}</dd>
          </div>
        </dl>
      )}

      {showHelp && !connected && (
        <div className="help">
          <TriangleAlert />
          <div>
            <b>{app.help.title}.</b> To fix it:
            <ol>
              {app.help.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {connected && (
        <div className="accs">
          {channels.map((ch) => (
            <AccountLine key={ch.id} channel={ch} choose={channels.length > 1} />
          ))}
        </div>
      )}

      {logins.map((l) => (
        <div key={l.id} className="login">
          {l.kind === 'INSTAGRAM' ? 'Instagram' : 'Facebook'} login{l.name ? ` as ${l.name}` : ''}
          {l.tokenExpiresAt &&
            ` · access until ${new Date(l.tokenExpiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`}
          {l.reconnectSoon && (
            <a className="linkbtn" href={href}>
              Reconnect now
            </a>
          )}
        </div>
      ))}
    </section>
  );
}

function AppGlyph({ app }: { app: SocialApp }) {
  // Instagram connects with Instagram's own login; Facebook and WhatsApp through Facebook.
  return <PlatformGlyph platform={app.app === 'instagram' ? 'INSTAGRAM' : 'FACEBOOK'} />;
}

function AccountLine({ channel, choose }: { channel: Channel; choose: boolean }) {
  const [confirm, setConfirm] = useState(false);
  const setPrimary = useSetPrimary();
  return (
    <div className="acc">
      <Avatar name={channel.displayName} src={channel.pictureUrl} size={36} />
      <div className="who">
        <b>{channel.displayName}</b>
        <small>{detail(channel)}</small>
      </div>
      <div className="acts">
        {choose && (
          <label title="The account shown on the dashboard">
            <input
              type="radio"
              name={`primary-${channel.platform}`}
              checked={channel.isPrimary}
              disabled={setPrimary.isPending}
              onChange={() => setPrimary.mutate(channel)}
            />
            On dashboard
          </label>
        )}
        <Link className="btn ghost sm" to={`/accounts/${channel.id}`}>
          View <ArrowRight />
        </Link>
        <button className="btn ghost sm" onClick={() => setConfirm(true)}>
          Disconnect
        </button>
      </div>
      {confirm && <DisconnectModal channel={channel} onClose={() => setConfirm(false)} />}
    </div>
  );
}

function detail(ch: Channel): string {
  if (ch.platform === 'INSTAGRAM')
    return [ch.handle && `@${ch.handle}`, ch.profile && `${compact(ch.profile.followers)} followers`].filter(Boolean).join(' · ');
  if (ch.platform === 'FACEBOOK')
    return [ch.profile?.category, ch.profile && `${compact(ch.profile.followers)} followers`].filter(Boolean).join(' · ');
  const l = messagingLimit(ch.profile?.phone.messagingLimitTier);
  return [ch.handle, l.label !== '—' && `${l.label} customers a day`].filter(Boolean).join(' · ');
}

/* ---------- email (dummy: connects in memory only) ---------- */

const MAIL = [
  { id: 'gmail', name: 'Gmail / Google Workspace', Logo: Gmail },
  { id: 'outlook', name: 'Outlook / Microsoft 365', Logo: Outlook },
];

function EmailCard() {
  const toast = useToast();
  const [acct, setAcct] = useState<{ id: string; address: string } | null>(null);
  const connected = MAIL.find((m) => m.id === acct?.id);

  return (
    <section className={`appcard${acct ? ' on' : ''}`}>
      <div className="hd">
        <span className="picon" style={{ width: 48, height: 48 }}>
          {connected ? <connected.Logo width={48} height={48} aria-hidden /> : <Mail width={40} height={40} aria-hidden />}
        </span>
        <div className="t">
          <div className="name">
            <h3>Email</h3>
            {acct ? <Tag tone="good">Connected</Tag> : <Tag tone="grey">Not connected</Tag>}
          </div>
          <small>Log in with Google or Microsoft. We only read the support inbox you pick</small>
        </div>
      </div>

      {acct ? (
        <div className="accs">
          <div className="acc">
            <Avatar name={acct.address} size={36} />
            <div className="who">
              <b>{acct.address}</b>
              <small>Complaints are sorted and replies wait for your approval</small>
            </div>
            <div className="acts">
              <button className="btn ghost sm" onClick={() => { setAcct(null); toast('Email disconnected'); }}>
                Disconnect
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <dl className="facts">
            <div><dt>You'll see</dt><dd>Complaints and questions from email in your Inbox</dd></div>
            <div><dt>You need</dt><dd>A Gmail or Outlook support address</dd></div>
          </dl>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            {MAIL.map((m) => (
              <button
                key={m.id}
                className="btn primary"
                onClick={() => { setAcct({ id: m.id, address: 'support@ashatraders.in' }); toast(`${m.name.split(' ')[0]} connected`); }}
              >
                <m.Logo width={16} height={16} aria-hidden /> Connect {m.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
