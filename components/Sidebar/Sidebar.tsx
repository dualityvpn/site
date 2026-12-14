'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Sidebar.module.scss';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

// The labels are keys of Account.nav in i18n/messages.json.
const LINKS = [
  { href: '/profile', label: 'account', icon: '/assets/icons/account-icon.svg' },
  { href: '/profile/plans', label: 'plans', icon: '/assets/icons/plans-icon.svg' },
  { href: '/profile/delete', label: 'delete', icon: '/assets/icons/trash-icon.svg' },
] as const;

export default function Sidebar() {
  const pathname = usePathname();
  const t = useTranslations('Account.nav');
  return (
    <nav className={styles.nav}>
      {LINKS.map((l) => {
        const active = pathname === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            className={clsx(styles.link, active && styles.active)}
          >
            <div className={styles.container}>
              <img
                src={l.icon}
                alt=""
                className={styles.icon}
              />
              {t(l.label)}
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
