'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useMagicLinkVerify } from '@/lib/hooks/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import { handleAuthSuccess, extractErrorMessage } from '@/lib/utils/auth';
import styles from './page.module.scss';
import Button from '@/ui/Button/Button';

const REDIRECT_DELAY_MS = 1500; // Allow user to see success message before redirect

function MagicLinkVerifyContent() {
  const t = useTranslations('Auth.verify');
  const searchParams = useSearchParams();
  const router = useRouter();
  const qc = useQueryClient();
  const code = searchParams?.get('code');

  const { mutate: verify, isPending } = useMagicLinkVerify();
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!code) {
      setError(t('missingCode'));
      return;
    }

    verify(
      { code },
      {
        onSuccess: async () => {
          setVerified(true);
          await handleAuthSuccess(qc);

          // Redirect after delay
          const timeoutId = setTimeout(() => {
            router.push('/profile/plans');
          }, REDIRECT_DELAY_MS);

          return () => clearTimeout(timeoutId);
        },
        onError: (e: unknown) => {
          setError(extractErrorMessage(e, t('failed')));
        },
      }
    );
  }, [code, verify, qc, router, t]);

  if (isPending) {
    return (
      <section className={styles.container} aria-busy="true">
        <div className={styles.spinner} role="status" aria-label={t('loading')}></div>
        <h2 className={styles.title}>{t('verifying')}</h2>
        <p className={styles.description}>{t('wait')}</p>
      </section>
    );
  }

  if (verified) {
    return (
      <section className={styles.container} aria-busy="false">
        <div className={styles.successIcon} role="img" aria-label={t('successIcon')}>✓</div>
        <h2 className={styles.title}>{t('verified')}</h2>
        <p className={styles.description}>{t('redirecting')}</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className={styles.container} aria-busy="false">
        <div className={styles.errorIcon} role="img" aria-label={t('errorIcon')}>✕</div>
        <h2 className={styles.title}>{t('failedTitle')}</h2>
        <p className={styles.errorText} role="alert">{error}</p>
        <Button onClick={() => router.push('/signin')} className={styles.button}>
          {t('goToSignIn')}
        </Button>
      </section>
    );
  }

  return null;
}

export default function MagicLinkVerifyPage() {
  const t = useTranslations('Auth.verify');
  return (
    <Suspense
      fallback={
        <section className={styles.container} aria-busy="true">
          <div className={styles.spinner} role="status" aria-label={t('loading')}></div>
          <h2 className={styles.title}>{t('loading')}</h2>
        </section>
      }
    >
      <MagicLinkVerifyContent />
    </Suspense>
  );
}
