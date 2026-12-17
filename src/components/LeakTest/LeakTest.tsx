import type { ReactNode } from 'react';
import styles from './LeakTest.module.scss';

type Props = {
  title: string;
  intro: string;
  /** The result cards (`ResultCard`), side by side. */
  results: ReactNode;
  /** What the results mean (`Verdict`), once the test has run. */
  verdict?: ReactNode;
  /** The message shown when the test could not run. */
  error?: string;
  run: { onClick: () => void; running: boolean; label: string; runningLabel: string };
  /** The explanation under the test: how it works, what a leak means, the FAQ. */
  children: ReactNode;
  /** A link to the other leak test. */
  related?: ReactNode;
  /** What the test keeps, in small print at the end. */
  note: ReactNode;
};

/** The page of a leak test: results, verdict, a button to run it again, and the text around them. */
export default function LeakTest({ title, intro, results, verdict, error, run, children, related, note }: Props) {
  return (
    <article className={styles.article}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.intro}>{intro}</p>

      <div className={styles.results}>{results}</div>

      {verdict}

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={run.onClick}
          disabled={run.running}
        >
          {run.running ? run.runningLabel : run.label}
        </button>
      </div>

      <div className={styles.body}>{children}</div>

      {related && <p className={styles.related}>{related}</p>}

      <p className={styles.note}>{note}</p>
    </article>
  );
}
