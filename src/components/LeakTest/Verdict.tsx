import clsx from 'clsx';
import type { ReactNode } from 'react';
import styles from './LeakTest.module.scss';

type Props = {
  /** `warn`: a leak is likely; `ok`: none was seen; `info`: the result needs the reader's own check. */
  tone: 'ok' | 'warn' | 'info';
  title: string;
  children: ReactNode;
};

/** What a leak test's results mean, under them. */
export default function Verdict({ tone, title, children }: Props) {
  return (
    <section className={clsx(styles.verdict, styles[tone])}>
      <h2 className={styles.verdictTitle}>{title}</h2>
      <p className={styles.verdictText}>{children}</p>
    </section>
  );
}
