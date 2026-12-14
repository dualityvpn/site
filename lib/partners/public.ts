// The one thing the follower's page asks user-api about a code: the name its partner chose to be shown
// with (GET /v1/partner/public/<code>). user-api answers the same for an unknown code, a code that is no
// partner's and a partner without a name (`display_name` null), so the page cannot tell them apart and
// renders all three alike, with the code in place of the name. Server only.
import { z } from 'zod';
import { API_BASE_URL } from '@/lib/config/env.server';

/** How long a name is reused before it is asked again; a partner's new name shows within this time. */
const NAME_REVALIDATE_SECONDS = 300;
/** The page does not wait longer than this for the name: it renders with the code instead. */
const NAME_TIMEOUT_MS = 2000;

const publicPartnerSchema = z.object({
  data: z.object({ display_name: z.string().trim().min(1).max(64).nullable() }),
});

/** The partner's display name of `code`; undefined when there is none, or when user-api did not answer. */
export async function partnerDisplayName(code: string): Promise<string | undefined> {
  if (!API_BASE_URL) return undefined;
  try {
    const response = await fetch(`${API_BASE_URL}/partner/public/${encodeURIComponent(code)}`, {
      next: { revalidate: NAME_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(NAME_TIMEOUT_MS),
    });
    if (!response.ok) return undefined;
    const parsed = publicPartnerSchema.safeParse(await response.json());
    return parsed.success ? (parsed.data.data.display_name ?? undefined) : undefined;
  } catch {
    // The name is a nicety: without it the page shows the code, as for any code.
    return undefined;
  }
}
