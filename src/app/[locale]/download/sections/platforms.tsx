'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { buttonClassName } from '@/ui/Button/Button';
import {
  DOWNLOAD_PLATFORM_OF,
  PLATFORM_LIST_PARAMS,
  platformDownloads,
  type PlatformDownload,
} from '@/lib/download/store-links';
import { detectPlatform } from '@/lib/utils/devices';
import type { LandingPlatform } from '@/data/landing-pages';
import bento from '@/styles/bento.module.scss';
import styles from '../page.module.scss';

/** The look of a platform's tile, in the order of the tiles. */
const TILE_THEME: Record<LandingPlatform, string> = {
  ios: clsx(bento.outlined, styles.tileWhite),
  android: styles.tileBlack,
  mac: styles.tileGray,
  windows: clsx(bento.outlined, styles.tileWhite),
};

type PlatformsSectionProps = {
  /** The card beside the heading (server-rendered: the phones and the chips). */
  aside: ReactNode;
  /** Under the buttons: what only some visitors are offered (the Telegram bot in Russian). */
  extra?: ReactNode;
};

/**
 * The heading of the download page and a tile per platform. The server renders every platform
 * (crawlers, and visitors without JavaScript, see them all); in the browser a visitor whose platform
 * is detected gets its store as one big button, and the other platforms as tiles. Nothing moves
 * when that happens: the button takes the place of a hint, and the tiles keep their height.
 */
export default function PlatformsSection({ aside, extra }: PlatformsSectionProps) {
  const t = useTranslations('Download');
  const downloads = platformDownloads('download');
  const titleId = useId();
  const [detected, setDetected] = useState<LandingPlatform | undefined>(undefined);

  useEffect(() => {
    setDetected(DOWNLOAD_PLATFORM_OF[detectPlatform()]);
  }, []);

  const primary = downloads.find((download) => download.platform === detected);
  const tiles = primary ? downloads.filter((download) => download !== primary) : downloads;

  return (
    <>
      <div className={clsx(bento.span7, styles.intro)}>
        <h1 className={styles.title}>{t('Smart.lead', PLATFORM_LIST_PARAMS)}</h1>
        <p className={styles.lead}>{t('lead')}</p>
        <div className={styles.primarySlot}>
          {primary ? <PrimaryDownload download={primary} /> : <p className={styles.chooseHint}>{t('Tiles.choose')}</p>}
        </div>
        {extra}
      </div>

      {aside}

      <div
        role="region"
        className={clsx(bento.span12, styles.platforms)}
        aria-labelledby={titleId}
      >
        <h2
          id={titleId}
          className={styles.platformsTitle}
        >
          {primary ? t('Smart.otherPlatforms') : t('Tiles.all')}
        </h2>
        <ul className={styles.tiles}>
          {tiles.map((download) => (
            <PlatformTile
              key={download.platform}
              download={download}
            />
          ))}
        </ul>
      </div>
    </>
  );
}

/** The store of the visitor's platform as a big button, and its other links (the APK) under it. */
function PrimaryDownload({ download }: { download: PlatformDownload }) {
  const t = useTranslations('Download');
  const [store, ...others] = download.links;
  return (
    <div className={styles.primary}>
      <a
        href={store.href}
        className={buttonClassName({ theme: 'black', className: clsx(bento.action, styles.primaryButton) })}
      >
        {t(store.label)}
      </a>
      {others.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className={styles.secondaryLink}
        >
          {t(link.label)}
        </a>
      ))}
    </div>
  );
}

/** A platform: its name and a button per link. */
function PlatformTile({ download }: { download: PlatformDownload }) {
  const t = useTranslations('Download');
  const nameId = useId();
  const onBlack = download.platform === 'android';
  return (
    <li className={clsx(styles.tile, TILE_THEME[download.platform])}>
      {download.platform === 'windows' && (
        <span className={clsx(bento.chip, bento.chipDark, styles.betaTag)}>{t('Tiles.beta')}</span>
      )}
      <h3
        id={nameId}
        className={styles.tileName}
      >
        {t(download.name)}
      </h3>
      <div className={styles.tileLinks}>
        {download.links.map((link, index) => (
          <a
            key={link.href}
            href={link.href}
            aria-describedby={nameId}
            className={clsx(
              styles.tileLink,
              index === 0 ? styles.tileLinkSolid : styles.tileLinkOutlined,
              onBlack && styles.tileLinkOnBlack,
            )}
          >
            {t(link.short)}
          </a>
        ))}
      </div>
    </li>
  );
}
