'use client';

import { useState, useCallback } from 'react';
import { GoogleAuthProvider, OAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/config/firebase';
import { useFirebaseAuth } from './useAuth';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { handleAuthSuccess, extractErrorMessage } from '@/lib/utils/auth';

import { generateFingerprint } from '@/lib/utils/fingerprint';

/** Google and Apple sign-in; `returnTo` is where to go once signed in (a safe path of this site). */
export function useSocialAuth(returnTo: string = '/profile') {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { mutateAsync: firebaseAuth } = useFirebaseAuth();
  const qc = useQueryClient();
  const router = useRouter();
  const t = useTranslations('Auth.social');

  const handleSuccess = useCallback(async () => {
    await handleAuthSuccess(qc);
    router.push(returnTo);
  }, [qc, router, returnTo]);

  const signInWithGoogle = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const auth = getFirebaseAuth();
      const provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');

      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();
      const fingerprint = generateFingerprint();

      await firebaseAuth({ id_token: idToken, fingerprint });
      await handleSuccess();
    } catch (err) {
      const message = extractErrorMessage(err, t('googleFailed'));
      setError(message);
      console.error('Google sign-in error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [firebaseAuth, handleSuccess, t]);

  const signInWithApple = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const auth = getFirebaseAuth();
      const provider = new OAuthProvider('apple.com');
      provider.addScope('email');
      provider.addScope('name');

      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();
      const fingerprint = generateFingerprint();

      await firebaseAuth({ id_token: idToken, fingerprint });
      await handleSuccess();
    } catch (err) {
      const message = extractErrorMessage(err, t('appleFailed'));
      setError(message);
      console.error('Apple sign-in error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [firebaseAuth, handleSuccess, t]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    signInWithGoogle,
    signInWithApple,
    isLoading,
    error,
    clearError,
  };
}
