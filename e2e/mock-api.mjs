// A stand-in for user-api (API_BASE_URL) while the smoke tests run.
import http from 'node:http';
import { plans } from 'duality-config';

const port = 4010;
const ok = (data) => ({ meta: null, data });

const profile = {
  user_id: '00000000-0000-0000-0000-000000000001',
  email: 'user@example.com',
  is_verified: true,
  type: 'customer',
  status: {
    is_premium: true,
    is_lifetime: false,
    access_level_id: 'basic',
    active_until: '2030-01-01T00:00:00.000500',
  },
  legal: { is_accepted_tos: true, is_accepted_privacy_policy: true, is_accepted_bandwidth_policy: true },
};

// GET /v1/code/discount as user-api answers it: a follower (the access token `test-follower`)
// holds the catalogue's discount with a Stripe coupon; any other account holds none.
const FOLLOWER_DISCOUNT = {
  active: true,
  percent: 50,
  expires_at: '2030-01-01T00:00:00Z',
  stripe_coupon_id: 'example_follower_50',
  app_store_offer_id: null,
  play_offer_id: 'example-follower-50',
  telegram_stars: false,
};
const NO_DISCOUNT = {
  active: false,
  percent: null,
  expires_at: null,
  stripe_coupon_id: null,
  app_store_offer_id: null,
  play_offer_id: null,
  telegram_stars: false,
};

// GET /v1/payments/methods: methods outside the stores and Stripe with a price of the monthly Premium plan: one with
// no provider (available: false), as user-api answers before a provider is installed, and one a provider takes,
// whose checkout answers the provider's page (PAYMENT_PAGE).
const PAYMENT_METHODS = [
  {
    method_id: 'test_method',
    label: 'Test method',
    available: false,
    prices: [{ product_id: 'premium_monthly', access_level: 'premium', period_months: 1, price: 500, currency: 'RUB' }], // price-check-ignore: test data
  },
  {
    method_id: 'test_paid_method',
    label: 'Test paid method',
    available: true,
    prices: [{ product_id: 'premium_monthly', access_level: 'premium', period_months: 1, price: 500, currency: 'RUB' }], // price-check-ignore: test data
  },
];
const PAYMENT_PAGE = 'https://pay.example.test/checkout/1';

const routes = {
  'POST /v1/auth/login': () => ok({ access_token: 'test-access', refresh_token: 'test-refresh', token_type: 'bearer' }),
  'POST /v1/auth/signUp': () => ok({ require_challenge: true, access_token: null, refresh_token: null }),
  'GET /v1/profile': () => ok(profile),
  'GET /v1/profile/limits': () =>
    ok({ is_online: true, is_suspended: false, limits: { current_usage: 0, max_usage: 0, next_reset: null } }),
  'PATCH /v1/profile/settings/password': () => ok({}),
  'PATCH /v1/profile/settings/email': () => ok({}),
  'DELETE /v1/profile': () => ok({}),
  'POST /v1/profile/logout': () => ok({}),
  'GET /v1/code/discount': (req) =>
    ok(req.headers.authorization === 'Bearer test-follower' ? FOLLOWER_DISCOUNT : NO_DISCOUNT),
  'GET /v1/payments/methods': () => ok(PAYMENT_METHODS),
  'POST /v1/payments/methods/test_paid_method/checkout': () => ok({ payment_url: PAYMENT_PAGE }),
};

// The partner cabinet (/v1/partner). The account starts as no partner; a test sets the state it
// needs with POST /__mock/partner {"state": "none" | "new" | "earning" | "ready", "displayName"?: string,
// "links"?: true (two tracked links with counts), "termsAccepted"?: false (a partner from before the current
// Partner Terms)}. The current version is the catalogue's partners.termsVersion, as user-api reads it; without it
// nothing is asked.
const TERMS_VERSION = plans().partners?.termsVersion ?? null;
// An address for USDC on Polygon (PoS), with its EIP-55 checksum.
const WALLET = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed';
const partnerError = (status, code, detail) => ({ status, body: { meta: null, errors: [{ code, detail }] } });
const sale = (day, number, share) => ({
  occurred_at: `2026-${day}T10:00:00`,
  kind: share < 0 ? 'refund' : 'sale',
  payment_number: number,
  share_percent: number <= 2 ? 100 : 30,
  share_usd: share,
  net_revenue_usd: Math.abs(share) * (number <= 2 ? 1 : 3.33),
});
const partner = {
  state: 'none',
  wallet: null,
  walletOutdated: false,
  requested: false,
  displayName: null,
  links: [],
  keys: [],
  acceptedTerms: null,
};

// Voucher keys an operator gave the partner (/v1/partner/keys): `keys: true` in POST /__mock/partner gives
// three unused keys, one redeemed and one revoked, in the order user-api lists them.
const givenKey = (key, status, months = 12, redeemedAt = null) => ({
  key,
  product_id: months === 12 ? 'basic_year' : 'premium_month',
  access_level: months === 12 ? 'basic' : 'premium',
  period_months: months,
  status,
  redeemed_at: redeemedAt,
  given_at: '2026-12-01T10:00:00',
});
const seededKeys = () => [
  givenKey('K7QM-2XPA-HB4N-T9RW', 'active'),
  givenKey('MZ3E-8QKD-WC5R-YP2H', 'active'),
  givenKey('PQ6T-R3NV-7JXA-E4KM', 'active', 1),
  givenKey('D9WH-5MBC-2RTP-XQ8L', 'redeemed', 12, '2026-12-05T14:30:00'),
  givenKey('V2LN-K8ZF-3HQE-WM6S', 'revoked', 1),
];

// Tracked links (/v1/partner/links). `seed` gives an earning partner two links with counts.
const MAX_LINKS = 50;
const SLUG_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const newSlug = () => Array.from({ length: 5 }, () => SLUG_ALPHABET[Math.floor(Math.random() * 31)]).join('');
const link = (slug, name, clicks = 0, entries = 0, paying = 0) => ({
  slug,
  name,
  url: `https://dualityvpn.io/r/ANNA/${slug}`,
  start_param: `ANNA-${slug}`,
  created_at: '2026-12-09T10:00:00',
  clicks,
  entries,
  paying_accounts: paying,
});
const seededLinks = () => [
  link('k3x9p', 'YouTube video 12 Dec', 412, 23, 6),
  link('m7qtr', 'Telegram post, pinned', 96, 5, 1),
];
function linksAnswer() {
  const active = partner.links.filter((l) => !l.archived);
  const earning = partner.state === 'earning' || partner.state === 'ready';
  const sum = (key) => partner.links.reduce((total, l) => total + l[key], 0);
  return {
    links: [...active].reverse().map((l) => ({ ...l, archived: undefined })),
    unattributed: {
      entries: Math.max((earning ? 37 : 0) - sum('entries'), 0),
      paying_accounts: Math.max((earning ? 9 : 0) - sum('paying_accounts'), 0),
    },
    max_links: MAX_LINKS,
  };
}

function overview() {
  const earning = partner.state === 'earning' || partner.state === 'ready';
  const available = partner.state === 'ready' ? 48.6 : earning ? 12.4 : 0;
  const requested = partner.requested ? available : 0;
  const payouts = [
    ...(partner.requested
      ? [
          {
            uuid: 'p2',
            amount_usd: requested,
            wallet: partner.wallet,
            status: 'requested',
            requested_at: '2026-12-09T09:00:00',
            due_by: '2026-12-16T09:00:00',
            decided_at: null,
            tx_hash: null,
            reason: null,
          },
        ]
      : []),
    ...(earning
      ? [
          {
            uuid: 'p1',
            amount_usd: 21.5, // price-check-ignore: test data, not a price
            wallet: WALLET,
            status: 'paid',
            requested_at: '2026-10-02T09:00:00',
            due_by: '2026-10-09T09:00:00',
            decided_at: '2026-10-05T12:00:00',
            tx_hash: `0x${'a'.repeat(64)}`,
            reason: null,
          },
        ]
      : []),
  ];
  const state = partner.requested
    ? 'requested'
    : partner.wallet === null
      ? 'no_wallet'
      : available >= 20
        ? 'available'
        : 'below_minimum';
  return {
    stats: {
      campaign_id: 'creator_anna',
      accounts_entered: earning ? 37 : 0,
      paying_accounts: earning ? 9 : 0,
      sales: earning ? 14 : 0,
      refunds: earning ? 1 : 0,
      net_revenue_usd: earning ? 61.2 : 0,
      share_usd: earning ? 84.1 : 0,
      payable_usd: earning ? 21.5 + available : 0,
    },
    paid_usd: earning ? 21.5 : 0,
    requested_usd: requested,
    available_usd: available - requested,
    pending_usd: earning ? 50.2 : 0,
    next_payable_at: earning ? '2027-02-14T00:00:00' : null,
    payout_state: state,
    wallet: partner.wallet,
    wallet_outdated: partner.walletOutdated,
    minimum_payout_usd: 20,
    payout_delay_days: 45,
    payout_within_days: 7,
    full_share_payments: 2,
    full_share_percent: 100,
    later_share_percent: 30,
    code: 'ANNA',
    share_link: 'https://dualityvpn.io/r/ANNA',
    display_name: partner.displayName,
    terms_version: TERMS_VERSION,
    terms_accepted: TERMS_VERSION === null || partner.acceptedTerms === TERMS_VERSION,
    recent_sales: earning
      ? [
          sale('12-07', 3, 1.47),
          sale('12-05', 1, 4.89), // price-check-ignore: test data, not a price
          sale('12-02', 2, -4.89), // price-check-ignore: test data, not a price
          sale('11-28', 2, 4.89), // price-check-ignore: test data, not a price
          sale('11-20', 1, 4.89), // price-check-ignore: test data, not a price
        ]
      : [],
    payouts,
  };
}

function partnerRoute(method, path, body) {
  if (method === 'POST' && path === '/__mock/partner') {
    Object.assign(partner, {
      state: body.state,
      // outdatedWallet: the partner had saved a USDT TRC-20 address, which user-api answers as none.
      wallet: body.state === 'none' || body.state === 'new' || body.outdatedWallet ? null : WALLET,
      walletOutdated: Boolean(body.outdatedWallet),
      requested: false,
      displayName: body.displayName ?? null,
      links: body.links ? seededLinks().reverse() : [],
      keys: body.keys ? seededKeys() : [],
      acceptedTerms: body.termsAccepted === false ? null : TERMS_VERSION,
    });
    return { status: 200, body: ok({}) };
  }
  if (!path.startsWith('/v1/partner')) return undefined;
  // Public, no token: the same answer for an unknown code as for a partner without a name. MAYA is a
  // partner with a name, LEON one without; ANNA is the cabinet's account (unnamed unless a test names it).
  const publicCode = path.match(/^\/v1\/partner\/public\/([^/]+)$/);
  if (method === 'GET' && publicCode) {
    const code = decodeURIComponent(publicCode[1]).toUpperCase();
    const name = code === 'MAYA' ? 'Maya Travels' : code === 'ANNA' ? partner.displayName : null;
    return { status: 200, body: ok({ display_name: name }) };
  }
  // A click of a tracked link: counted when the link exists, the same answer when it does not.
  const click = path.match(/^\/v1\/partner\/public\/([^/]+)\/links\/([^/]+)\/click$/);
  if (method === 'POST' && click) {
    const known = decodeURIComponent(click[1]).toUpperCase() === 'ANNA';
    const target = known && partner.links.find((l) => l.slug === click[2] && !l.archived);
    if (target) target.clicks += 1;
    return { status: 200, body: ok({}) };
  }
  const termsRefused = () => partnerError(409, 16018, 'Accept the current Partner Terms');
  if (method === 'POST' && path === '/v1/partner/signup') {
    const created = partner.state === 'none';
    if (created && TERMS_VERSION !== null && body.terms_version !== TERMS_VERSION) return termsRefused();
    if (created) Object.assign(partner, { state: 'new', acceptedTerms: body.terms_version ?? null });
    return {
      status: 200,
      body: ok({ campaign_id: 'creator_anna', code: 'ANNA', share_link: 'https://dualityvpn.io/r/ANNA', created }),
    };
  }
  if (partner.state === 'none') return partnerError(404, 16004, 'Not a partner');
  if (method === 'GET' && path === '/v1/partner') return { status: 200, body: ok(overview()) };
  if (method === 'POST' && path === '/v1/partner/terms') {
    if (TERMS_VERSION === null || body.terms_version !== TERMS_VERSION) return termsRefused();
    partner.acceptedTerms = TERMS_VERSION;
    return {
      status: 200,
      body: ok({ campaign_id: 'creator_anna', terms_version: TERMS_VERSION, accepted_at: '2026-12-10T12:00:00' }),
    };
  }
  if (method === 'PUT' && path === '/v1/partner/wallet') {
    const wallet = body.wallet ?? '';
    if (!/^0x[0-9a-fA-F]{40}$/.test(wallet) || /^0x0{40}$/.test(wallet)) {
      return partnerError(422, 16005, 'Not a USDC address on Polygon (PoS)');
    }
    partner.wallet = wallet;
    partner.walletOutdated = false;
    return { status: 200, body: ok({ campaign_id: 'creator_anna', wallet: body.wallet, changed: true }) };
  }
  if (method === 'GET' && path === '/v1/partner/links') return { status: 200, body: ok(linksAnswer()) };
  if (method === 'GET' && path === '/v1/partner/keys') return { status: 200, body: ok({ keys: partner.keys }) };
  if (method === 'POST' && path === '/v1/partner/links') {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > 60) return partnerError(422, 16013, 'Invalid link name');
    if (partner.links.filter((l) => !l.archived).length >= MAX_LINKS) return partnerError(409, 16014, 'Too many links');
    const created = link(newSlug(), name);
    partner.links.push(created);
    return { status: 200, body: ok(created) };
  }
  const linkPath = path.match(/^\/v1\/partner\/links\/([^/]+)$/);
  if (method === 'DELETE' && linkPath) {
    const target = partner.links.find((l) => l.slug === linkPath[1] && !l.archived);
    if (!target) return partnerError(404, 16015, 'Link not found');
    target.archived = true;
    return { status: 200, body: ok({ slug: target.slug, archived_at: '2026-12-09T12:00:00' }) };
  }
  if (method === 'PUT' && path === '/v1/partner/profile') {
    const name = typeof body.display_name === 'string' ? body.display_name.trim() : null;
    if (name !== null && !/^[\p{L}\p{N} ._'-]{2,32}$/u.test(name)) return partnerError(422, 16012, 'Invalid name');
    const changed = name !== partner.displayName;
    partner.displayName = name || null;
    return { status: 200, body: ok({ campaign_id: 'creator_anna', display_name: partner.displayName, changed }) };
  }
  if (method === 'POST' && path === '/v1/partner/payout') {
    if (overview().payout_state !== 'available') return partnerError(409, 16006, 'Payout not available');
    partner.requested = true;
    return { status: 200, body: ok({ payout: overview().payouts[0], payout_within_days: 7 }) };
  }
  return undefined;
}

// A JSON body (the partner routes); the login form is url-encoded and read as nothing.
const readBody = (req) =>
  new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      try {
        resolve(req.headers['content-type']?.includes('application/json') && data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
  });

http
  .createServer(async (req, res) => {
    const path = req.url.split('?')[0];
    const answer = partnerRoute(req.method, path, await readBody(req));
    if (answer) {
      res.writeHead(answer.status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(answer.body));
      return;
    }
    const route = routes[`${req.method} ${path}`];
    res.writeHead(route ? 200 : 404, { 'content-type': 'application/json' });
    res.end(JSON.stringify(route ? route(req) : { errors: [{ detail: 'not mocked' }] }));
  })
  .listen(port, () => console.log(`mock user-api on ${port}`));
