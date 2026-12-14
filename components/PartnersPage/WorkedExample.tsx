import type { PartnerTerms } from '@/lib/pricing/catalog';
import { MONTHS, monthlyEstimate, oneCustomer } from '@/lib/partners/earnings';
import { formatUsd } from '@/lib/pricing/format';
import styles from './PartnersPage.module.scss';

type Labels = {
  title: string;
  /** "They subscribe to Basic at <price> a month; about <net> of each payment reaches us." */
  setup: string;
  payment: (number: number) => string;
  later: (from: number, to: number) => string;
  each: (amount: string) => string;
  year: string;
  scale: string;
  note: string;
};

type Props = {
  terms: PartnerTerms;
  /** The monthly price of the plan the example takes (the catalogue's). */
  price: number;
  /** How many new followers a month the last line scales the example to. */
  followers: number;
  labels: (figures: { price: string; net: string; followers: number; yearOn: string }) => Labels;
};

/**
 * One follower on a monthly plan, worked out payment by payment from the catalogue's terms: the share of each
 * of the first payments, of every later one, the first year, and the same for a number of followers a month.
 */
export default function WorkedExample({ terms, price, followers, labels }: Props) {
  const customer = oneCustomer(price, terms);
  const estimate = monthlyEstimate(followers, price, terms);
  const l = labels({
    price: formatUsd(price),
    net: formatUsd(customer.net),
    followers,
    yearOn: formatUsd(estimate.yearOn),
  });
  const first = Array.from({ length: Math.min(terms.fullSharePayments, MONTHS) }, (_, i) => i + 1);

  return (
    <figure className={styles.example}>
      <figcaption className={styles.exampleTitle}>{l.title}</figcaption>
      <p className={styles.exampleSetup}>{l.setup}</p>
      <dl className={styles.ledger}>
        {first.map((number) => (
          <div
            key={number}
            className={styles.ledgerRow}
          >
            <dt>{l.payment(number)}</dt>
            <dd>{formatUsd(customer.fullPayment)}</dd>
          </div>
        ))}
        {terms.fullSharePayments < MONTHS && (
          <div className={styles.ledgerRow}>
            <dt>{l.later(terms.fullSharePayments + 1, MONTHS)}</dt>
            <dd>{l.each(formatUsd(customer.laterPayment))}</dd>
          </div>
        )}
        <div className={styles.ledgerTotal}>
          <dt>{l.year}</dt>
          <dd>{formatUsd(customer.firstYear)}</dd>
        </div>
      </dl>
      <p className={styles.exampleScale}>{l.scale}</p>
      <p className={styles.exampleNote}>{l.note}</p>
    </figure>
  );
}
