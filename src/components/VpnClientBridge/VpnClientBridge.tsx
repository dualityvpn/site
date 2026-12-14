'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import { findClientByLink } from '@/lib/telegram/vpn-clients';
import { TELEGRAM_BOT_URL } from '@/lib/config/config';
import screen from '@/styles/telegram-screen.module.scss';

type Target = { name: string; link: string };

/** The import link from the fragment, if it belongs to one of the known clients. */
function readTarget(): Target | null {
  const link = new URLSearchParams(window.location.hash.slice(1)).get('link');
  if (!link) return null;
  const client = findClientByLink(link);
  return client ? { name: client.name, link } : null;
}

/**
 * Hands a subscription to a VPN client's URL scheme. Only the schemes of
 * lib/telegram/vpn-clients.ts are followed, so the page cannot be used to send
 * a visitor to an arbitrary scheme or site.
 */
export default function VpnClientBridge() {
  const t = useTranslations('TelegramMiniApp.open');
  const [target, setTarget] = useState<Target | null | undefined>(undefined);

  useEffect(() => {
    const found = readTarget();
    setTarget(found);
    // Try once on arrival; browsers that want a tap get the button below.
    if (found) window.location.href = found.link;
  }, []);

  return (
    <div
      className={screen.root}
      data-telegram-mini-app=""
    >
      <div className={screen.screen}>
        {target === null && <p className={screen.hint}>{t('invalid')}</p>}
        {target && (
          <>
            <h1 className={screen.title}>{t('title', { app: target.name })}</h1>
            <a href={target.link}>
              <Button
                theme="black"
                size="small"
                fullwidth
              >
                {t('button', { app: target.name })}
              </Button>
            </a>
            <p className={screen.hint}>{t('notInstalled', { app: target.name })}</p>
          </>
        )}
        {TELEGRAM_BOT_URL && (
          <a
            className={screen.link}
            href={TELEGRAM_BOT_URL}
            rel="noopener noreferrer"
          >
            {t('back')}
          </a>
        )}
      </div>
    </div>
  );
}
