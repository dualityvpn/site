// What a partner earns, worked out from the catalogue's terms: the one place the /partners page computes it,
// for the worked example in the hero and for the estimate further down. Pure functions, safe in both server
// and client components.
import type { PartnerTerms } from '@/lib/pricing/catalog';

/**
 * The part of a price that reaches us after the store's cut and taxes, as the page assumes it (its text
 * states it). The real share is the payment's net revenue, as Adapty reports it.
 */
export const NET_SHARE = 0.7;
export const MONTHS = 12;

/** What reaches us of one payment of `price`, as the page assumes it. */
export const netOf = (price: number): number => price * NET_SHARE;

/** The partner's share of a customer's payments 1 to `payments`, each worth `net`. */
export function shareOf(payments: number, net: number, terms: PartnerTerms): number {
  const full = Math.min(payments, terms.fullSharePayments);
  const later = Math.max(payments - terms.fullSharePayments, 0);
  return (net * (full * terms.fullSharePercent + later * terms.laterSharePercent)) / 100;
}

/**
 * One customer paying `price` a period: the share of a full-share payment, of a later one, and (for a monthly
 * customer) of the first year.
 */
export function oneCustomer(price: number, terms: PartnerTerms) {
  const net = netOf(price);
  return {
    net,
    fullPayment: shareOf(1, net, terms),
    laterPayment: (net * terms.laterSharePercent) / 100,
    firstYear: shareOf(MONTHS, net, terms),
  };
}

/**
 * `subscribers` new monthly customers a month, every one of whom keeps paying `price`: the partner's first
 * month, a month a year on (the newest customers at the full share, the older ones at the later share), and
 * one customer over a year.
 */
export function monthlyEstimate(subscribers: number, price: number, terms: PartnerTerms) {
  const net = netOf(price);
  const fullCohorts = Math.min(terms.fullSharePayments, MONTHS);
  return {
    firstMonth: subscribers * shareOf(1, net, terms),
    yearOn:
      (subscribers * net * (fullCohorts * terms.fullSharePercent + (MONTHS - fullCohorts) * terms.laterSharePercent)) /
      100,
    perSubscriber: shareOf(MONTHS, net, terms),
  };
}

/**
 * `subscribers` new yearly customers a month, every one of whom renews each year at `price`: the partner's first
 * year (every customer of the year pays its first year, at the full share), and one customer's share of each year
 * paid at the full share (years 1 to `fullSharePayments`) and of each later year.
 */
export function yearlyEstimate(subscribers: number, price: number, terms: PartnerTerms) {
  const customer = oneCustomer(price, terms);
  return {
    firstYear: subscribers * MONTHS * customer.fullPayment,
    fullYear: customer.fullPayment,
    laterYear: customer.laterPayment,
  };
}
