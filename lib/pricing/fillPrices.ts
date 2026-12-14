import { getPricingCatalog } from '@/lib/pricing/catalog';
import { formatUsd } from '@/lib/pricing/format';

// A text read from content/ (a blog post, llms.txt) never writes one of our prices. It writes a
// token and gets the canonical figure (duality-config) when it is read at build time:
//   {{price.basic.month}}          Basic, one month
//   {{price.premium.year}}         Premium, one year
//   {{price.basic.year.perMonth}}  a year of Basic divided by 12
const TOKEN = /\{\{price\.(basic|premium)\.(month|year)(\.perMonth)?\}\}/g;

/** Replace the price tokens of a text (a post's front matter included). */
export function fillPrices(text: string): string {
  const { subscriptions } = getPricingCatalog();
  const filled = text.replace(TOKEN, (_token, tier: 'basic' | 'premium', period: 'month' | 'year', perMonth) => {
    const usd = subscriptions[tier][period];
    return formatUsd(perMonth && period === 'year' ? usd / 12 : usd);
  });
  const unknown = /\{\{price\.[^}]*\}\}/.exec(filled);
  if (unknown) throw new Error(`Unknown price token: ${unknown[0]}`);
  return filled;
}

// The plan figures a text from data/ or content/ states, as tokens filled from the catalogue:
//   {{devices.basic}}, {{devices.premium}}  device limit of the plan
//   {{free.welcomeGb}}                      the free plan's data gift at sign-up, in GB
//   {{partners.codeBonusGb}}                what a partner's code gives, in GB (partners.codeBonusPackage)
//   {{partners.followerTrialDays}}          the days of Premium a partner's code gives
//                                           (partners.followerPremiumTrial.days)
//   {{partners.<term>}}                     a term of the partner program (PartnerTerms): fullSharePercent,
//                                           fullSharePayments, laterSharePercent, minimumPayoutUsd,
//                                           payoutDelayDays, payoutWithinDays, attributionWindowDays
const FIGURE_TOKEN =
  /\{\{(devices\.(?:free|basic|premium)|free\.welcomeGb|partners\.(?:codeBonusGb|followerTrialDays|fullSharePercent|fullSharePayments|laterSharePercent|minimumPayoutUsd|payoutDelayDays|payoutWithinDays|attributionWindowDays))\}\}/g;

/** Replace the plan-figure tokens of a text. A figure the catalogue lacks stops the build like an unknown token. */
export function fillPlanFigures(text: string): string {
  const { planCopy, partnerCodeBonusGb, partnerFollowerOffer, partnerTerms } = getPricingCatalog();
  const figures: Record<string, number | undefined> = {
    'devices.free': planCopy.free.maxDevices,
    'devices.basic': planCopy.basic.maxDevices,
    'devices.premium': planCopy.premium.maxDevices,
    'free.welcomeGb': planCopy.free.freeWelcomeGb,
    'partners.codeBonusGb': partnerCodeBonusGb,
    'partners.followerTrialDays': partnerFollowerOffer?.kind === 'premiumTrial' ? partnerFollowerOffer.days : undefined,
    'partners.fullSharePercent': partnerTerms?.fullSharePercent,
    'partners.fullSharePayments': partnerTerms?.fullSharePayments,
    'partners.laterSharePercent': partnerTerms?.laterSharePercent,
    'partners.minimumPayoutUsd': partnerTerms?.minimumPayoutUsd,
    'partners.payoutDelayDays': partnerTerms?.payoutDelayDays,
    'partners.payoutWithinDays': partnerTerms?.payoutWithinDays,
    'partners.attributionWindowDays': partnerTerms?.attributionWindowDays,
  };
  const filled = text.replace(FIGURE_TOKEN, (token, name: string) => {
    const figure = figures[name];
    if (figure === undefined) throw new Error(`The catalogue has no figure for ${token}`);
    return String(figure);
  });
  const unknown = /\{\{[^}]*\}\}/.exec(filled);
  if (unknown) throw new Error(`Unknown figure token: ${unknown[0]}`);
  return filled;
}
