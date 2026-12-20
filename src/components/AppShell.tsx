import { useEffect, useRef, useState } from 'react';
import { CASES } from '../pages/Attention';
import { Link, NavLink, Outlet } from 'react-router';
import { Bot, CircleAlert, LayoutGrid, LogOut, Megaphone, Menu, MessageCircle, PenLine, Plug, RefreshCw, Settings, Users } from './icons';
import { type Overview, type Platform } from '../lib/api';
import { compact, STALE_MS } from '../lib/format';
import { primaryOf, useMe, useOverview, useRefreshAll } from '../lib/queries';
import { Logo } from './Logo';
import { Avatar, PlatformIcon, PLATFORM_NAME, Tag } from './ui';

const SOCIAL: Platform[] = ['INSTAGRAM', 'FACEBOOK', 'WHATSAPP'];

const COMING = [
  { label: 'Create post', Icon: PenLine },
  { label: 'WhatsApp broadcast', Icon: Megaphone },
];

const navClass = ({ isActive }: { isActive: boolean }) => `nav${isActive ? ' active' : ''}`;

function followersOf(ch: ReturnType<typeof primaryOf>): number | null {
  if (!ch?.profile) return null;
  if (ch.platform === 'INSTAGRAM' || ch.platform === 'FACEBOOK') return ch.profile.followers;
  return null;
}

/** Refresh once per visit when saved data is older than 15 minutes (mvp doc §7.5). */
function useAutoRefresh(data: Overview | undefined) {
  const refreshAll = useRefreshAll();
  const done = useRef(false);
  useEffect(() => {
    const chs = data?.channels;
    if (!chs?.length || done.current) return;
    // Never-synced accounts already show their own error; the seller can retry them by hand.
    const stale = chs.some((c) => c.lastSyncedAt && Date.now() - new Date(c.lastSyncedAt).getTime() > STALE_MS);
    if (stale) {
      done.current = true;
      refreshAll.mutate(true);
    }
  }, [data, refreshAll]);
}

/** Layout: sidebar + page. */
export function AppShell() {
  const me = useMe();
  const overview = useOverview();
  const [menuOpen, setMenuOpen] = useState(false);
  useAutoRefresh(overview.data);

  const channels = overview.data?.channels;
  const linked = SOCIAL.map((platform) => ({ platform, channel: primaryOf(channels, platform) })).filter((n) => n.channel);
  const needsAttention =
    !!overview.data?.connections.some((c) => c.reconnectSoon) || !!channels?.some((c) => c.status !== 'ACTIVE');

  return (
    <>
      <div className="mobilebar">
        <button className="btn ghost icon" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <Menu />
        </button>
        <Link className="logo" to="/dashboard">
          <Logo />
        </Link>
      </div>
      <div className="app">
        {menuOpen && <div className="navscrim" onClick={() => setMenuOpen(false)} />}
        {/* A link click inside the menu closes it on mobile. */}
        <aside
          className={`sidebar${menuOpen ? ' open' : ''}`}
          onClick={(e) => (e.target as HTMLElement).closest('a') && setMenuOpen(false)}
        >
          <Link className="logo" to="/dashboard">
            <Logo />
          </Link>

          <nav className="navgroup">
            <NavLink to="/dashboard" end className={navClass}>
              <LayoutGrid />
              <span className="label">Dashboard</span>
            </NavLink>
          </nav>

          <nav className="navgroup" style={{ marginTop: 2 }}>
            <NavLink to="/inbox" className={navClass}>
              <MessageCircle />
              <span className="label">Inbox</span>
              <Tag className="end">4</Tag>
            </NavLink>
            <NavLink to="/attention" className={navClass}>
              <CircleAlert />
              <span className="label">Needs you</span>
              <Tag tone="warn" className="end">{CASES.filter((c) => !c.done).length}</Tag>
            </NavLink>
            <NavLink to="/followups" className={navClass}>
              <RefreshCw />
              <span className="label">Follow-ups</span>
              <Tag tone="warn" className="end">1</Tag>
            </NavLink>
            <NavLink to="/agents" className={navClass}>
              <Bot />
              <span className="label">Agents</span>
            </NavLink>
          </nav>

          <div className="navlabel">Social</div>
          <nav className="navgroup">
            {linked.map(({ platform, channel }) => {
              const f = followersOf(channel);
              return (
                <NavLink key={platform} to={`/accounts/${channel!.id}`} className={navClass}>
                  <span className="ic">
                    <PlatformIcon platform={platform} size={20} />
                  </span>
                  <span className="label">{PLATFORM_NAME[platform]}</span>
                  {channel!.status !== 'ACTIVE' ? (
                    <span className="end alert" title="Needs attention" />
                  ) : (
                    f !== null && (
                      <Tag tone="grey" className="end">
                        {compact(f)}
                      </Tag>
                    )
                  )}
                </NavLink>
              );
            })}
            <NavLink to="/integrations" className={navClass}>
              <Plug />
              <span className="label">Integrations</span>
              {!linked.length ? <Tag className="end">Start here</Tag> : needsAttention && <span className="end alert" title="Needs attention" />}
            </NavLink>
          </nav>

          <div className="navlabel">Workspace</div>
          <nav className="navgroup">
            <NavLink to="/team" className={navClass}>
              <Users />
              <span className="label">Team</span>
            </NavLink>
            <NavLink to="/settings" className={navClass}>
              <Settings />
              <span className="label">Settings</span>
            </NavLink>
          </nav>

          <div className="navlabel">Coming next</div>
          <div className="navgroup">
            {COMING.map(({ label, Icon }) => (
              <div key={label} className="nav soon" aria-disabled>
                <Icon />
                <span className="label">{label}</span>
              </div>
            ))}
          </div>

          <div className="me">
            <Link to="/profile" className="me-link" title="Your profile">
              <Avatar name={me.data?.user.name ?? ''} />
              <div className="id">
                <b>{me.data?.user.name ?? ''}</b>
                <small>{me.data?.workspace.name}</small>
              </div>
            </Link>
            <Link className="btn ghost icon" to="/login" aria-label="Log out" title="Log out">
              <LogOut />
            </Link>
          </div>
        </aside>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </>
  );
}
