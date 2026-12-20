import { createContext, useCallback, useContext, useEffect, useState, type ComponentType, type ReactNode, type SVGProps } from 'react';
import Facebook from '@thesvg/react/facebook';
import Instagram from '@thesvg/react/instagram';
import Whatsapp from '@thesvg/react/whatsapp';
import { CircleAlert, CircleCheck } from './icons';
import type { ChannelStatus, Platform } from '../lib/api';
import { initials } from '../lib/format';

/* ---------- Platform marks ---------- */

export const PLATFORM_KEY: Record<Platform, 'ig' | 'fb' | 'wa'> = {
  INSTAGRAM: 'ig',
  FACEBOOK: 'fb',
  WHATSAPP: 'wa',
};

export const PLATFORM_NAME: Record<Platform, string> = {
  INSTAGRAM: 'Instagram',
  FACEBOOK: 'Facebook',
  WHATSAPP: 'WhatsApp',
};

/** Every platform logo has a default and a mono variant. */
type BrandLogo = ComponentType<SVGProps<SVGSVGElement> & { variant?: 'default' | 'mono' }>;

const BRAND: Record<Platform, BrandLogo> = {
  INSTAGRAM: Instagram,
  FACEBOOK: Facebook,
  WHATSAPP: Whatsapp,
};

/** One-colour brand mark in the current text colour, for use inside buttons. Logos from theSVG. */
export function PlatformGlyph({ platform, size = 16 }: { platform: Platform; size?: number }) {
  const Logo = BRAND[platform];
  return <Logo variant="mono" width={size} height={size} fill="currentColor" aria-hidden />;
}

/** The platform's official full-colour logo. Logos from theSVG (@thesvg/react). */
export function PlatformIcon({ platform, size = 32 }: { platform: Platform; size?: number }) {
  const Logo = BRAND[platform];
  return (
    <span className={`picon ${PLATFORM_KEY[platform]}`} style={{ width: size, height: size }}>
      <Logo width={size} height={size} aria-label={PLATFORM_NAME[platform]} />
    </span>
  );
}

/* ---------- Avatar ---------- */

export function Avatar({
  name,
  src,
  size = 32,
  big,
  ring,
}: {
  name: string | null | undefined;
  src?: string | null;
  size?: number;
  big?: boolean;
  ring?: Platform;
}) {
  const [failed, setFailed] = useState(false);
  const style = big
    ? { boxShadow: ring ? `0 0 0 2px var(--${PLATFORM_KEY[ring]})` : undefined }
    : { width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.36)) };
  return (
    <div className={big ? 'bigav' : 'av'} style={style}>
      {src && !failed ? (
        <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        initials(name)
      )}
    </div>
  );
}

/* ---------- Tags (the price-tag signature) ---------- */

export type TagTone = 'accent' | 'grey' | 'good' | 'warn' | 'bad';

export function Tag({ tone = 'accent', children, className = '' }: { tone?: TagTone; children: ReactNode; className?: string }) {
  return <span className={`tag${tone === 'accent' ? '' : ` ${tone}`}${className ? ` ${className}` : ''}`}>{children}</span>;
}

export function StatusTag({ status, connected = true }: { status?: ChannelStatus; connected?: boolean }) {
  if (!connected) return <Tag tone="grey">Not connected</Tag>;
  if (status === 'NEEDS_RECONNECT') return <Tag tone="warn">Needs reconnect</Tag>;
  if (status === 'ERROR') return <Tag tone="bad">Refresh failed</Tag>;
  return <Tag tone="good">Connected</Tag>;
}

export function Spinner({ size = 14 }: { size?: number }) {
  return <span className="spin" style={{ width: size, height: size }} aria-label="Loading" />;
}

/* ---------- Modal ---------- */

export function Modal({
  title,
  children,
  footer,
  onClose,
  wide,
}: {
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true">
        {title && <div className="mh">{title}</div>}
        {children}
        {footer && <div className="mf">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------- Toasts ---------- */

type Toast = { id: number; msg: string; bad?: boolean };
const ToastCtx = createContext<(msg: string, bad?: boolean) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((msg: string, bad?: boolean) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, msg, bad }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast${t.bad ? ' bad' : ''}`}>
            {t.bad ? <CircleAlert /> : <CircleCheck />}
            {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
