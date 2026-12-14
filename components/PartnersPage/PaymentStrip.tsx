import type { PartnerTerms } from '@/lib/pricing/catalog';
import styles from './PartnersPage.module.scss';

type Props = {
  terms: PartnerTerms;
  title: string;
  /** "Payment 1": the label of one of the first payments. */
  paymentLabel: (number: number) => string;
  /** The label of the later payments, drawn as one group. */
  laterLabel: string;
  caption: string;
};

/** How many later payments the strip draws: enough to read as "and so on". */
const LATER_BARS = 4;
/** The height of the value above a bar, its margin included (.barValue). */
const VALUE_SPACE = 50;

/**
 * One customer's payments as bars whose height is the partner's share of each: the first
 * `fullSharePayments` at `fullSharePercent`, then `laterSharePercent` for every payment after.
 */
export default function PaymentStrip({ terms, title, paymentLabel, laterLabel, caption }: Props) {
  const full = Array.from({ length: terms.fullSharePayments }, (_, i) => i + 1);
  const tallest = Math.max(terms.fullSharePercent, terms.laterSharePercent, 1);
  // A share of the track below the value written on top (VALUE_SPACE): the bars keep the terms' proportion.
  const height = (percent: number) => `calc((100% - ${VALUE_SPACE}px) * ${Math.max(percent / tallest, 0.04)})`;

  return (
    <figure className={styles.strip}>
      <figcaption className={styles.stripTitle}>{title}</figcaption>
      <div className={styles.bars}>
        {full.map((number) => (
          <div
            key={number}
            className={styles.barColumn}
          >
            <span className={styles.barTrack}>
              <span className={styles.barValue}>{terms.fullSharePercent}%</span>
              <span
                className={styles.bar}
                style={{ height: height(terms.fullSharePercent) }}
              />
            </span>
            <span className={styles.barLabel}>{paymentLabel(number)}</span>
          </div>
        ))}
        <div className={styles.laterGroup}>
          <div className={styles.barTrack}>
            <span className={styles.barValue}>{terms.laterSharePercent}%</span>
            <span
              className={styles.laterBars}
              style={{ height: height(terms.laterSharePercent) }}
            >
              {Array.from({ length: LATER_BARS }, (_, i) => (
                <span
                  key={i}
                  className={styles.laterBar}
                />
              ))}
            </span>
          </div>
          <span className={styles.barLabel}>{laterLabel}</span>
        </div>
      </div>
      <p className={styles.stripCaption}>{caption}</p>
    </figure>
  );
}
