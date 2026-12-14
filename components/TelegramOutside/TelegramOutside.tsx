'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import Button from '@/ui/Button/Button';
import { TELEGRAM_BOT_URL } from '@/lib/config/config';
import screen from '@/styles/telegram-screen.module.scss';

/** The Mini App opened in a normal browser: point to the bot and to the site. */
export default function TelegramOutside() {
  const t = useTranslations('TelegramMiniApp.outside');

  return (
    <div className={screen.screen}>
      <h1 className={screen.title}>{t('title')}</h1>
      <p className={screen.hint}>{t('text')}</p>
      <Link href="/">
        <Button
          theme="black"
          size="small"
          fullwidth
        >
          {t('goToSite')}
        </Button>
      </Link>
      {TELEGRAM_BOT_URL && (
        <a
          href={TELEGRAM_BOT_URL}
          rel="noopener noreferrer"
        >
          <Button
            theme="white"
            size="small"
            fullwidth
          >
            {t('openInTelegram')}
          </Button>
        </a>
      )}
    </div>
  );
}
