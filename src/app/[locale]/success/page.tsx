'use client';

import { Suspense } from 'react';
import { useTranslations } from 'next-intl';
import Success from './Success';

export default function SuccessPage() {
  const t = useTranslations('Checkout');
  return (
    <Suspense fallback={<div>{t('loading')}</div>}>
      <Success />
    </Suspense>
  );
}
