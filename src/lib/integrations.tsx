import type { ComponentType, ReactNode, SVGProps } from 'react';
import Linkedin from '@thesvg/react/linkedin';
import Pinterest from '@thesvg/react/pinterest';
import Telegram from '@thesvg/react/telegram';
import Youtube from '@thesvg/react/youtube';
import type { ConnectApp, Platform } from './api';

/**
 * The Integrations catalogue. Each app connects on its own login, so a seller connects only the
 * apps they use. To add an app later, add an entry here (and its connect flow on the API).
 */

export type SocialApp = {
  app: ConnectApp;
  platform: Platform;
  /** How it connects, shown under the name. */
  login: string;
  /** What Headquarter shows once it's connected. */
  shows: string;
  /** What the seller needs before connecting. */
  needs: string;
  /** Shown when the login worked but found nothing, or the account type was refused. */
  help: { title: string; steps: ReactNode[] };
};

export const SOCIAL_APPS: SocialApp[] = [
  {
    app: 'instagram',
    platform: 'INSTAGRAM',
    login: 'Log in with Instagram. No Facebook Page needed',
    shows: 'Profile, followers and latest posts',
    needs: 'A Business or Creator account',
    help: {
      title: 'Instagram only connects Business and Creator accounts',
      steps: [
        'Instagram app → Settings → Account type and tools',
        <>
          Switch to a <b>Professional account</b> (Business or Creator). It's free
        </>,
        'Come back and connect again',
      ],
    },
  },
  {
    app: 'facebook',
    platform: 'FACEBOOK',
    login: 'Log in with Facebook and pick your Pages',
    shows: 'Page details, followers and latest posts',
    needs: 'Admin access to your business Page',
    help: {
      title: 'No Facebook Page found',
      steps: [
        'You need to be an admin of the Page',
        'No Page yet? Create one from the menu on facebook.com',
        <>
          Connect again and tick the Page when Facebook asks <b>which Pages</b>
        </>,
      ],
    },
  },
  {
    app: 'whatsapp',
    platform: 'WHATSAPP',
    login: 'Log in with Facebook and pick your WhatsApp Business account',
    shows: 'Business profile, quality rating and messaging limit',
    needs: 'A number on the WhatsApp Business Platform',
    help: {
      title: 'No WhatsApp Business account found',
      steps: [
        'Open Meta Business Suite → WhatsApp accounts',
        'Add your business phone number',
        'Come back and connect again',
      ],
    },
  },
];

export type UpcomingApp = { id: string; name: string; blurb: string; Logo: ComponentType<SVGProps<SVGSVGElement>> };

/** Logos from theSVG (@thesvg/react). */
export const UPCOMING_APPS: UpcomingApp[] = [
  { id: 'youtube', name: 'YouTube', blurb: 'Videos and Shorts', Logo: Youtube },
  { id: 'pinterest', name: 'Pinterest', blurb: 'Pins and boards', Logo: Pinterest },
  { id: 'telegram', name: 'Telegram', blurb: 'Channel posts', Logo: Telegram },
  { id: 'linkedin', name: 'LinkedIn', blurb: 'Company page posts', Logo: Linkedin },
];
