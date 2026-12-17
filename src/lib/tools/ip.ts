import { isIP } from 'node:net';
import type { IpFamily } from '@/lib/types/ip';

/** The family of an address, null for a string that is not one (a header can hold anything). Server only. */
export function ipFamily(value: string): IpFamily | null {
  const family = isIP(value);
  return family === 4 || family === 6 ? family : null;
}
