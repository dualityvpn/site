import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import styles from './AccountPage.module.scss';

type AccountPageProps = {
  title: string;
  /** A link back to the account overview, on the pages under it. */
  back?: boolean;
  children: ReactNode;
};

// The frame of an account page (/profile and the pages under it): the way back, the title, the content.
export default function AccountPage({ title, back = false, children }: AccountPageProps) {
  const t = useTranslations('Account');
  return (
    <div className={styles.page}>
      {back && (
        <Link
          href="/profile"
          className={styles.back}
        >
          {t('back')}
        </Link>
      )}
      <h1 className={styles.title}>{title}</h1>
      {children}
    </div>
  );
}
