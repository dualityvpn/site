'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Button from '@/ui/Button/Button';
import styles from './SmartDownloadButton.module.scss';
import clsx from 'clsx';
import { DOWNLOAD_LINKS } from '@/lib/config/config';
import { googlePlayFrom, type DownloadPlacement } from '@/lib/download/store-links';
import { detectPlatform, type Platform } from '@/lib/utils/devices';
import { Link } from '@/i18n/routing';

type DownloadOption = {
  id: string;
  labelKey: string;
  href: string;
};

// An option exists only when its link is configured (lib/config/config.ts). The macOS DMG
// has no link yet.
const downloadOptions = (placement: DownloadPlacement): DownloadOption[] =>
  [
    { id: 'mac-appstore', labelKey: 'macAppStore', href: DOWNLOAD_LINKS.iosAppStore },
    { id: 'ios', labelKey: 'ios', href: DOWNLOAD_LINKS.iosAppStore },
    { id: 'google-play', labelKey: 'googlePlay', href: googlePlayFrom(placement) },
    { id: 'android', labelKey: 'android', href: DOWNLOAD_LINKS.androidApk },
    { id: 'windows', labelKey: 'windows', href: DOWNLOAD_LINKS.windows },
    { id: 'sidequest', labelKey: 'sidequest', href: DOWNLOAD_LINKS.sidequest },
  ].filter((option): option is DownloadOption => option.href !== undefined);

const DEFAULT_OPTION_ID = 'mac-appstore';

/** The option for the visitor's platform, else the default, else the first one; none when no link is configured. */
function getPrimaryOption(options: DownloadOption[], platform: Platform): DownloadOption | undefined {
  const platformToOptionId: Record<Platform, string> = {
    macOs: 'mac-appstore',
    windows: 'windows',
    ios: 'ios',
    android: 'google-play',
    other: DEFAULT_OPTION_ID,
  };

  const optionId = platformToOptionId[platform];
  return options.find((o) => o.id === optionId) ?? options.find((o) => o.id === DEFAULT_OPTION_ID) ?? options[0];
}

type SmartDownloadButtonProps = {
  /** The page the button is on: the Google Play link's install referrer names it. */
  placement: DownloadPlacement;
  className?: string;
  /** Adds the router guide (/router) to the menu; the page decides, since only it can tell whether /router is published. */
  withRouterGuide?: boolean;
};

export default function SmartDownloadButton({
  placement,
  className,
  withRouterGuide = false,
}: SmartDownloadButtonProps) {
  const t = useTranslations('Download');
  const prefersReducedMotion = useReducedMotion();
  const [platform, setPlatform] = useState<Platform>('other');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPlatform(detectPlatform());
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const otherOptions = downloadOptions(placement);
  const primaryOption = getPrimaryOption(otherOptions, platform);

  // No download link is configured: no button.
  if (!primaryOption) return null;

  const dropdownVariants = {
    hidden: { opacity: 0, y: -20, scale: 1 },
    visible: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -20, scale: 1 },
  };

  return (
    <div
      className={clsx(styles.container, className)}
      ref={dropdownRef}
    >
      <div className={styles.buttonGroup}>
        <a
          href={primaryOption.href}
          className={styles.primaryLink}
          aria-label={t(`Smart.${primaryOption.labelKey}`)}
        >
          <Button
            theme="black"
            className={styles.primaryButton}
          >
            <span>{t(`Smart.${primaryOption.labelKey}`)}</span>
          </Button>
        </a>

        <button
          type="button"
          className={styles.dropdownToggle}
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label={t('Smart.otherPlatforms')}
          aria-haspopup="true"
        >
          <svg
            className={clsx(styles.chevron, isOpen && styles.open)}
            width="12"
            height="8"
            viewBox="0 0 12 8"
            aria-hidden="true"
          >
            <path
              d="M1 1L6 6L11 1"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.ul
            className={styles.dropdown}
            role="menu"
            initial={prefersReducedMotion ? false : 'hidden'}
            animate={prefersReducedMotion ? undefined : 'visible'}
            exit={prefersReducedMotion ? undefined : 'exit'}
            variants={dropdownVariants}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {otherOptions.map((option) => (
              <li
                key={option.id}
                role="none"
              >
                <a
                  href={option.href}
                  className={styles.dropdownItem}
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                  aria-label={t(`Smart.${option.labelKey}`)}
                >
                  <span>{t(`Smart.${option.labelKey}`)}</span>
                </a>
              </li>
            ))}
            {withRouterGuide && (
              <li role="none">
                <Link
                  href="/router"
                  className={styles.dropdownItem}
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                >
                  <span>{t('Smart.router')}</span>
                </Link>
              </li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>

      <p className={styles.hint}>{t('Smart.hint')}</p>
    </div>
  );
}
