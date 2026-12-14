'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { sendForm } from '@/app/actions/send-form';
import type { FormName, FormValuesByName } from '@/lib/types/integrations';

export function useSendForm<N extends FormName>(form: N) {
  const t = useTranslations('FormStatus');
  const [isSubmitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const alive = useRef(true);

  // Resolves to whether the form was delivered.
  async function handleSubmit(values: FormValuesByName[N]): Promise<boolean> {
    if (isSubmitting) return false;
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    const result = await sendForm(form, values);
    if (!alive.current) return result.success;

    setSubmitting(false);

    if (result.success) {
      setSuccess(t(result.message));
      setError(null);
    } else {
      setError(t(result.message));
      setSuccess(null);
    }
    return result.success;
  }

  function reset() {
    setError(null);
    setSuccess(null);
  }

  return { handleSubmit, isSubmitting, error, success, reset };
}
