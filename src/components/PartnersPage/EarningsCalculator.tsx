'use client';

import { useId, useState } from 'react';
import clsx from 'clsx';
import type { Period, PartnerTerms, Tier } from '@/lib/pricing/catalog';
import { formatUsd } from '@/lib/pricing/format';
import { monthlyEstimate, yearlyEstimate } from '@/lib/partners/earnings';
import styles from './PartnersPage.module.scss';

type Labels = {
  /** "Billed": the monthly and yearly toggle. */
  period: string;
  monthly: string;
  yearly: string;
  plan: string;
  basic: string;
  premium: string;
  /** "a month", after a price. */
  perMonth: string;
  /** "a year", after a price. */
  perYear: string;
  subscribers: string;
  firstMonth: string;
  yearOn: string;
  perSubscriber: string;
  /** Yearly plans: the first year of new subscribers, a subscriber's full-share years, and each later year. */
  firstYear: string;
  fullYears: string;
  laterYears: string;
};

type Props = {
  terms: PartnerTerms;
  /** The price of each plan for each period, USD (the catalogue's). */
  prices: Record<Tier, Record<Period, number>>;
  labels: Labels;
  /** What the estimate assumes, from the page text. */
  note: string;
};

const SUBSCRIBERS = { min: 1, max: 200, initial: 10 };
const TIERS = ['basic', 'premium'] as const satisfies readonly Tier[];
const PERIODS = ['month', 'year'] as const satisfies readonly Period[];

type Result = { label: string; value: number };

/** Monthly plans: the first month, a month a year on, and one subscriber over a year. */
function monthlyResults(subscribers: number, price: number, terms: PartnerTerms, labels: Labels): Result[] {
  const estimate = monthlyEstimate(subscribers, price, terms);
  return [
    { label: labels.firstMonth, value: estimate.firstMonth },
    { label: labels.yearOn, value: estimate.yearOn },
    { label: labels.perSubscriber, value: estimate.perSubscriber },
  ];
}

/** Yearly plans: the first year, and one subscriber's share of each full-share year and of each later year. */
function yearlyResults(subscribers: number, price: number, terms: PartnerTerms, labels: Labels): Result[] {
  const estimate = yearlyEstimate(subscribers, price, terms);
  return [
    { label: labels.firstYear, value: estimate.firstYear },
    { label: labels.fullYears, value: estimate.fullYear },
    { label: labels.laterYears, value: estimate.laterYear },
  ];
}

/**
 * An estimate of what a partner earns with N new subscribers a month on one plan, every one of whom keeps
 * paying. Monthly: the first month, a month a year on (the newest customers at the full share, the older ones
 * at the later share) and one customer over a year. Yearly: the first year, and one customer's share of each
 * full-share year and of each later year.
 */
export default function EarningsCalculator({ terms, prices, labels, note }: Props) {
  const [period, setPeriod] = useState<Period>('month');
  const [plan, setPlan] = useState<Tier>('basic');
  const [subscribers, setSubscribers] = useState(SUBSCRIBERS.initial);
  const sliderId = useId();

  const price = prices[plan][period];
  const results =
    period === 'month'
      ? monthlyResults(subscribers, price, terms, labels)
      : yearlyResults(subscribers, price, terms, labels);
  const perPeriod = period === 'month' ? labels.perMonth : labels.perYear;

  return (
    <div className={styles.calculator}>
      <div className={styles.calculatorInputs}>
        <fieldset className={styles.periodToggle}>
          <legend className={styles.inputLabel}>{labels.period}</legend>
          {PERIODS.map((option) => (
            <label
              key={option}
              className={clsx(styles.periodOption, period === option && styles.periodOptionActive)}
            >
              <input
                type="radio"
                name="period"
                value={option}
                checked={period === option}
                onChange={() => setPeriod(option)}
                className={styles.visuallyHidden}
              />
              {option === 'month' ? labels.monthly : labels.yearly}
            </label>
          ))}
        </fieldset>

        <fieldset className={styles.planPicker}>
          <legend className={styles.inputLabel}>{labels.plan}</legend>
          {TIERS.map((option) => (
            <label
              key={option}
              className={clsx(styles.planOption, plan === option && styles.planOptionActive)}
            >
              <input
                type="radio"
                name="plan"
                value={option}
                checked={plan === option}
                onChange={() => setPlan(option)}
                className={styles.visuallyHidden}
              />
              <span className={styles.planName}>{labels[option]}</span>
              <span className={styles.planPrice}>
                {formatUsd(prices[option][period])} {perPeriod}
              </span>
            </label>
          ))}
        </fieldset>

        <div className={styles.slider}>
          <label
            htmlFor={sliderId}
            className={styles.inputLabel}
          >
            {labels.subscribers}
          </label>
          <div className={styles.sliderRow}>
            <input
              id={sliderId}
              type="range"
              min={SUBSCRIBERS.min}
              max={SUBSCRIBERS.max}
              value={subscribers}
              onChange={(event) => setSubscribers(Number(event.target.value))}
              className={styles.range}
            />
            <output
              htmlFor={sliderId}
              className={styles.sliderValue}
            >
              {subscribers}
            </output>
          </div>
        </div>
      </div>

      <dl
        className={styles.calculatorResults}
        aria-live="polite"
      >
        {results.map((result) => (
          <div
            key={result.label}
            className={styles.result}
          >
            <dt className={styles.resultLabel}>{result.label}</dt>
            <dd className={styles.resultValue}>{formatUsd(result.value)}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.calculatorNote}>{note}</p>
    </div>
  );
}
