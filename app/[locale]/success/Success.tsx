'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import Button from '@/ui/Button/Button';
import { useVerifyCheckoutSession } from '@/lib/hooks/useCheckout';
import styles from './page.module.scss';

export default function Success() {
  const t = useTranslations('Checkout');
  const params = useSearchParams();
  const router = useRouter();
  const sessionId = params?.get('session_id');

  const { data, isLoading, isError } = useVerifyCheckoutSession(sessionId);

  return (
    <section style={{ textAlign: 'center', padding: '80px 20px' }}>
      {isLoading && <p>{t('verifying')}</p>}
      {data?.ok && (
        <>
          <h2 className={styles.title}>{t('thanksTitle')}</h2>
          <p className={styles.text}>{t('thanksText')}</p>
          <Button
            className={styles.btn}
            onClick={() => router.push('/profile')}
          >
            {t('goToAccount')}
          </Button>
        </>
      )}
      {isError && (
        <>
          <h2 className={styles.title}>{t('failedTitle')}</h2>
          <p className={styles.text}>{t('failedText')}</p>
          <Button
            className={styles.btn}
            onClick={() => router.push('/')}
          >
            {t('returnHome')}
          </Button>
        </>
      )}
    </section>
  );
}
