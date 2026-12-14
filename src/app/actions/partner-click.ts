'use server';

import { API_BASE_URL } from '@/lib/config/env.server';
import { shareCode, shareSlug } from '@/lib/partners/share';
import { logFailure } from '@/lib/utils/log';

// A visit of a partner's tracked link, counted by user-api (POST /v1/partner/public/<CODE>/links/<slug>/click,
// no account). user-api answers the same whether the link exists or not and caps what one link can be
// counted, so the answer is not read: the page renders the same either way.

/** How long the click may take; the visitor never waits for it. */
const CLICK_TIMEOUT_MS = 3000;

export async function recordPartnerClick(rawCode: string, rawSlug: string): Promise<void> {
  const code = shareCode(rawCode);
  const slug = shareSlug(rawSlug);
  if (!API_BASE_URL || !code || !slug) return;
  try {
    await fetch(`${API_BASE_URL}/partner/public/${encodeURIComponent(code)}/links/${encodeURIComponent(slug)}/click`, {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(CLICK_TIMEOUT_MS),
    });
  } catch (error) {
    logFailure('partner link click', error);
  }
}
