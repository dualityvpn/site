import type { ReactNode } from 'react';
import styles from './LeakTest.module.scss';

type Props = {
  heading: string;
  children: ReactNode;
};

/** One card of a leak test's results. */
export default function ResultCard({ heading, children }: Props) {
  return (
    <section className={styles.card}>
      <h2 className={styles.cardHeading}>{heading}</h2>
      {children}
    </section>
  );
}
