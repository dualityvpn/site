// The sample figures the cabinet preview on /partners shows: a partner a few months in, worked out from the
// catalogue's terms and price with the page's own arithmetic (lib/partners/earnings.ts), so the preview
// never states a share or a minimum the program does not have. Pure.
import { SITE_URL } from '@/lib/config/config';
import type { PartnerTerms } from '@/lib/pricing/catalog';
import type { PartnerLinks, PartnerOverview } from '@/lib/types/partner';
import { netOf, shareOf } from './earnings';

const SAMPLE_CODE = 'ANNA';
const SAMPLE_PAGE = `${SITE_URL}/r/${SAMPLE_CODE}`;
/** Customers who paid, and how many payments each has made so far. */
const CUSTOMERS = 9;
const PAYMENTS_EACH = 3;
const ENTERED = 37;
const DAY_MS = 86_400_000;

const cents = (usd: number) => Math.round(usd * 100) / 100;

/** The overview and the tracked links of the sample partner, at `now`. */
export function sampleCabinet(
  terms: PartnerTerms,
  monthlyPrice: number,
  now: Date,
): { overview: PartnerOverview; links: PartnerLinks } {
  const net = netOf(monthlyPrice);
  const earned = cents(CUSTOMERS * shareOf(PAYMENTS_EACH, net, terms));
  // The last month's payments are not payable yet.
  const pending = cents(CUSTOMERS * shareOf(1, net, terms) * 0.5);
  const available = cents(earned - pending);
  const nextPayable = new Date(now.getTime() + terms.payoutDelayDays * DAY_MS).toISOString();

  const overview: PartnerOverview = {
    stats: {
      campaign_id: 'creator_anna',
      accounts_entered: ENTERED,
      paying_accounts: CUSTOMERS,
      sales: CUSTOMERS * PAYMENTS_EACH,
      refunds: 0,
      net_revenue_usd: cents(CUSTOMERS * PAYMENTS_EACH * net),
      share_usd: earned,
      payable_usd: available,
    },
    paid_usd: 0,
    requested_usd: 0,
    available_usd: available,
    pending_usd: pending,
    next_payable_at: nextPayable,
    payout_state: available >= terms.minimumPayoutUsd ? 'available' : 'below_minimum',
    wallet: null,
    minimum_payout_usd: terms.minimumPayoutUsd,
    payout_delay_days: terms.payoutDelayDays,
    payout_within_days: terms.payoutWithinDays,
    full_share_payments: terms.fullSharePayments,
    full_share_percent: terms.fullSharePercent,
    later_share_percent: terms.laterSharePercent,
    code: SAMPLE_CODE,
    share_link: SAMPLE_PAGE,
    display_name: null,
    recent_sales: [],
    payouts: [],
  };

  const link = (slug: string, name: string, clicks: number, entries: number, paying: number) => ({
    slug,
    name,
    url: `${SAMPLE_PAGE}/${slug}`,
    start_param: `${SAMPLE_CODE}-${slug}`,
    created_at: now.toISOString(),
    clicks,
    entries,
    paying_accounts: paying,
  });
  const links: PartnerLinks = {
    links: [link('k3x9p', 'YouTube review, December', 412, 14, 4), link('m7qtr', 'Telegram channel post', 96, 5, 2)],
    unattributed: { entries: ENTERED - 19, paying_accounts: CUSTOMERS - 6 },
    max_links: 50,
  };
  return { overview, links };
}
