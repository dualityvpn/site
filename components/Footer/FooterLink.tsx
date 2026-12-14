import { Link } from '@/i18n/routing';
import styles from './FooterLink.module.scss';
import React from 'react';

type Props = React.ComponentProps<typeof Link> & { children: string };

export default function FooterLink({ children, ...rest }: Props) {
  return (
    <Link
      {...rest}
      className={styles.link}
      data-text={children}
    >
      <span className={styles.text}>{children}</span>
    </Link>
  );
}
