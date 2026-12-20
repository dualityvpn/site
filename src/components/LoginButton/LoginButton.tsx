'use client';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import ButtonLink from '@/ui/Button/ButtonLink';
import AccountDropdown from '@/components/AccountDropdown/AccountDropdown';
import { useProfile, useSession } from '@/lib/hooks/useProfile';
import styles from './LoginButton.module.scss';

// The header's account button: "Log in" when signed out, the account menu when signed in.
const LoginButton = () => {
  const pathname = usePathname();
  const t = useTranslations('Auth');
  const { data: session } = useSession();
  const { data } = useProfile(session?.authenticated === true);

  return data ? (
    <AccountDropdown email={data.email} />
  ) : (
    <ButtonLink
      href="/signin"
      theme="black"
      size="xsmall"
      className={clsx(styles.login, pathname === '/signin' && styles.activeLogin)}
    >
      {t('logIn')}
    </ButtonLink>
  );
};

export default LoginButton;
