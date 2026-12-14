'use client';

import React from 'react';
import Image from 'next/image';
import styles from './SocialAuthButton.module.scss';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

type SocialProvider = 'google' | 'apple';

interface SocialAuthButtonProps {
  provider: SocialProvider;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

// The label is the provider's key in Auth.social (i18n/messages.json).
const providerIcons: Record<SocialProvider, string> = {
  google: '/icons/google.svg',
  apple: '/icons/apple-black.svg',
};

const SocialAuthButton: React.FC<SocialAuthButtonProps> = ({
  provider,
  onClick,
  disabled = false,
  className,
}) => {
  const t = useTranslations('Auth.social');

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={clsx(styles.button, styles[provider], className)}
    >
      <Image
        src={providerIcons[provider]}
        alt=""
        width={24}
        height={24}
        className={styles.icon}
      />
      <span className={styles.label}>{t(provider)}</span>
    </button>
  );
};

export default SocialAuthButton;
