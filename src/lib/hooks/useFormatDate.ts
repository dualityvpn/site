'use client';

import { useFormatter } from 'next-intl';
import { parseUtc } from '@/lib/utils/date';

export function useFormatDate(): (value: string) => string {
  const format = useFormatter();
  return (value) => format.dateTime(parseUtc(value), { dateStyle: 'long' });
}
