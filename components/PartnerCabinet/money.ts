import { formatUsd } from '@/lib/pricing/format';
import type { UsdAmount } from '@/lib/types/partner';

/** An amount of user-api (a number or a decimal string) as a number of USD. */
export const usd = (amount: UsdAmount): number => Number(amount);

/** An amount of user-api as the site writes prices (formatUsd), with a minus in front when it is taken back. */
export const money = (amount: UsdAmount): string => {
  const value = usd(amount);
  return value < 0 ? `-${formatUsd(-value)}` : formatUsd(value);
};
