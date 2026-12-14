// The price a follower discount makes of a Stripe price. Pure: server and client components.

/**
 * A price in cents less `percent`, as Stripe applies a `percent_off` coupon: the discount
 * (cents x percent / 100) rounded to a whole cent, taken off the price.
 */
export function discountedCents(cents: number, percent: number): number {
  return cents - Math.round((cents * percent) / 100);
}
