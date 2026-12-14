'use client';

import Button from '@/ui/Button/Button';
import clsx from 'clsx';
import styles from './LoginButton.module.scss';
import Link from 'next/link';
import React from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import AccountDropdown from '@/components/AccountDropdown/AccountDropdown';
import { useProfile, useSession } from '@/lib/hooks/useProfile';

const LoginButton = () => {
  const pathname = usePathname();
  const t = useTranslations('Auth');
  const { data: session } = useSession();
  const { data } = useProfile(session?.authenticated === true);

  return data ? (
    <AccountDropdown label={data.email} />
  ) : (
    <Link href="/signin">
      <Button
        className={clsx(styles.login, pathname === '/signin' ? styles.activeLogin : '')}
        theme="white"
      >
        {t('logIn')}
        <div className={styles.iconContainer}>
          <img
            className={styles.icon}
            src={'/assets/icons/account-icon-hollow.svg'}
            alt={''}
          />
        </div>
      </Button>
    </Link>
  );
};

export default LoginButton;
