'use server';

import { headers } from 'next/headers';
import type { FormName, FormValuesByName, SendFormResult } from '@/lib/types/integrations';
import { isSupportWebhookConfigured, sendToSupport } from '@/lib/utils/support-webhook';

/**
 * Deliver the contact or abuse form to the support intake (SUPPORT_CONTACT_WEBHOOK).
 * Nothing of the submission and no webhook URL is logged.
 */
export async function sendForm<N extends FormName>(form: N, values: FormValuesByName[N]): Promise<SendFormResult> {
  const h = await headers();
  const context = { userAgent: h.get('user-agent') || 'n/a', referer: h.get('referer') || 'n/a' };

  if (!isSupportWebhookConfigured()) {
    console.error(`[forms] no delivery configured for the ${form} form`);
    return { success: false, message: 'notConfigured' };
  }

  return (await sendToSupport(form, values, context))
    ? { success: true, message: 'delivered' }
    : { success: false, message: 'failed' };
}
