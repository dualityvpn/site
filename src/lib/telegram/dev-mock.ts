// Development only (see dev-mock-loader.ts): fake Telegram, and fetch answered with fixtures (nothing reaches the backend).
// ?tgmock=new (terms step), ?tgsub=renewing|cancelled, ?tgtheme=light|dark, ?tglang=ru,
// ?tgpay=nogrant (a paid invoice whose plan is never granted).
// Enter a code: 16 letters or digits redeem a voucher (refused while a plan is active), UNKNOWN is
// not found, TOOMANY is over the attempt limit, anything else applies as a referral code.
import type { TelegramBottomButton, TelegramBackButton, TelegramWebApp } from '@/lib/types/telegram-web-app';
import type { RedeemCodeResult } from '@/lib/types/code';
import type {
  RotateSubscriptionResult,
  StarsInvoiceResult,
  StarsProduct,
  SubscriptionInfo,
} from '@/lib/types/telegram';

const MOCK_SUB_HOST = 'https://sub.example.invalid/v1/sub/';
const DAY_MS = 86_400_000;

const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
const startSub = params.get('tgsub');
const utcIn = (days: number) => new Date(Date.now() + days * DAY_MS).toISOString().replace('Z', '');

const state = {
  legalAccepted: !params.has('tgmock'),
  token: 'mock0token0',
  activeUntil: startSub ? utcIn(20) : (null as string | null),
  level: startSub ? 'basic' : (null as string | null),
  willRenew: startSub !== 'cancelled',
};

// Telegram's iOS palettes, as its script sets them on <html>.
const THEMES: Record<'light' | 'dark', Record<string, string>> = {
  light: {
    bg: '#ffffff',
    'secondary-bg': '#efeff4',
    text: '#000000',
    hint: '#8e8e93',
    link: '#007aff',
    button: '#007aff',
    'button-text': '#ffffff',
    'destructive-text': '#ff3b30',
  },
  dark: {
    bg: '#000000',
    'secondary-bg': '#1c1c1d',
    text: '#ffffff',
    hint: '#98989e',
    link: '#3e88f7',
    button: '#3e88f7',
    'button-text': '#ffffff',
    'destructive-text': '#eb5545',
  },
};

function applyTheme(scheme: 'light' | 'dark'): void {
  for (const [name, value] of Object.entries(THEMES[scheme])) {
    document.documentElement.style.setProperty(`--tg-theme-${name}-color`, value);
  }
}

// What the bot sells: one plan, Basic monthly (a Stars subscription).
const MOCK_STARS: Record<string, number> = { basic_monthly: 100 };

function bottomButton(isBack: boolean): TelegramBottomButton & TelegramBackButton {
  const el = document.createElement('button');
  el.setAttribute('data-dev-mock', isBack ? 'back' : 'main');
  el.style.cssText = isBack
    ? 'position:fixed;top:8px;left:8px;z-index:9999;padding:6px 12px;border-radius:8px;border:1px dashed #888;background:#fff'
    : 'position:fixed;bottom:0;left:0;right:0;z-index:9999;height:52px;border:0;background:#2481cc;color:#fff;font-size:16px';
  el.textContent = isBack ? '←' : '';
  el.hidden = true;
  document.body.appendChild(el);
  const handlers = new Set<() => void>();
  el.addEventListener('click', () => handlers.forEach((h) => h()));
  const api = {
    setParams(p: { text?: string; is_active?: boolean; is_visible?: boolean }) {
      // Same rule as Telegram's telegram-web-app.js.
      if (p.text !== undefined && !p.text.trim()) throw new Error('WebAppMainButtonParamInvalid');
      if (p.text !== undefined) el.textContent = `[mock] ${p.text}`;
      if (p.is_active !== undefined) el.disabled = !p.is_active;
      if (p.is_visible !== undefined) el.hidden = !p.is_visible;
      return api;
    },
    show: () => ((el.hidden = false), api),
    hide: () => ((el.hidden = true), api),
    showProgress: () => ((el.style.opacity = '0.6'), api),
    hideProgress: () => ((el.style.opacity = '1'), api),
    onClick: (cb: () => void) => (handlers.add(cb), api),
    offClick: (cb: () => void) => (handlers.delete(cb), api),
  };
  return api;
}

export function installMockWebApp(defaultLanguage: string): void {
  if (window.Telegram?.WebApp) return;
  const languageCode = params.get('tglang') ?? defaultLanguage;
  patchFetch();
  const scheme = params.get('tgtheme') === 'dark' ? 'dark' : 'light';
  if (params.has('tgtheme')) applyTheme(scheme);
  const app: TelegramWebApp = {
    initData: '',
    initDataUnsafe: { user: { id: 1, language_code: languageCode } },
    platform: 'dev-mock',
    MainButton: bottomButton(false),
    BackButton: bottomButton(true),
    isVersionAtLeast: () => true,
    ready: () => undefined,
    expand: () => undefined,
    openLink: (url) => void window.open(url, '_blank', 'noopener'),
    openTelegramLink: (url) => void window.open(url, '_blank', 'noopener'),
    openInvoice: (url, cb) => {
      const productId = url.split('/').pop() ?? '';
      const ok = window.confirm(`[dev mock] Pay invoice for ${productId}?`);
      setTimeout(() => {
        if (ok && params.get('tgpay') !== 'nogrant') {
          state.level = productId.split('_')[0];
          state.activeUntil = utcIn(30);
          state.willRenew = true;
        }
        cb?.(ok ? 'paid' : 'cancelled');
      }, 300);
    },
  };
  window.Telegram = { WebApp: app };
}

function subscription(): SubscriptionInfo {
  const premium = Boolean(state.level);
  return {
    user_id: '00000000-0000-0000-0000-000000000000',
    plan: {
      is_premium: premium,
      is_lifetime: false,
      access_level_id: state.level,
      active_until: state.activeUntil,
      source: premium ? 'telegram_stars' : 'free',
      will_renew: premium && state.willRenew,
    },
    usage: {
      current_usage: 1_234_567_890,
      max_usage: premium ? null : 5_368_709_120,
      next_reset: premium ? null : utcIn(3),
      is_suspended: false,
    },
    subscription_url_xray_json: `${MOCK_SUB_HOST}${state.token}?format=json`,
  };
}

type Body = Record<string, unknown>;

// A refusal of the backend: answered with its status and body instead of `data`.
class Refusal {
  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {}
}

const applicationError = (status: number, code: number) =>
  new Refusal(status, {
    meta: null,
    errors: [{ code, title: 'MockRefusal', id: null, detail: '[dev mock]', meta: null }],
  });

const VOUCHER_KEY = /^[A-Z0-9]{16}$/;

function redeemCode(typed: string): RedeemCodeResult {
  if (typed === 'TOOMANY') throw new Refusal(429, { detail: 'Rate limit exceeded. Try again in 3600 seconds.' });
  if (typed === 'UNKNOWN') throw applicationError(400, 13202);
  if (!VOUCHER_KEY.test(typed.replace(/[\s-]/g, '').toUpperCase())) {
    return {
      redeemed: {
        kind: 'referral',
        success: true,
        referrer_package_id: 'mock',
        referred_package_id: 'mock',
        referrer_id: null,
      },
    };
  }
  if (state.level) throw applicationError(409, 15008);
  state.level = 'premium';
  state.activeUntil = utcIn(30);
  state.willRenew = false;
  return {
    redeemed: {
      kind: 'voucher',
      product_id: 'premium_monthly',
      access_level: 'premium',
      period_months: 1,
      access_until: state.activeUntil,
    },
  };
}

// The Mini App endpoints, answered in the browser.
const ROUTES: Record<string, (body: Body) => unknown> = {
  'POST /api/auth/telegram': (body) => {
    if (body.is_accepted_tos && body.is_accepted_privacy_policy && body.is_accepted_bandwidth_policy) {
      state.legalAccepted = true;
    }
    const accepted = state.legalAccepted;
    return {
      legal: {
        is_accepted_tos: accepted,
        is_accepted_privacy_policy: accepted,
        is_accepted_bandwidth_policy: accepted,
      },
    };
  },
  'GET /api/telegram/stars/products': (): StarsProduct[] =>
    Object.entries(MOCK_STARS).map(([id, stars]) => ({
      product_id: id,
      access_level: id.split('_')[0],
      period_days: id.endsWith('monthly') ? 30 : 365,
      price_stars: stars,
      currency: 'XTR',
    })),
  'POST /api/telegram/stars/invoice': (body): StarsInvoiceResult => {
    const productId = String(body.product_id);
    if (state.level && state.level !== productId.split('_')[0]) {
      return {
        ok: false,
        reason: 'other_plan_active',
        message: '[dev mock] Another plan is active; you can switch when it ends.',
        invoice_link: null,
      };
    }
    return { ok: true, reason: null, message: null, invoice_link: `https://t.me/$mock/${productId}` };
  },
  'GET /api/profile/subscription': () => subscription(),
  'POST /api/profile/subscription/rotate': (): RotateSubscriptionResult => {
    state.token = `mock${Math.random().toString(36).slice(2, 10)}`;
    return { ...subscription(), credentials_revoked: 3, credentials_not_revoked: 0 };
  },
  'POST /api/code/redeem': (body) => redeemCode(String(body.code)),
};

function patchFetch(): void {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const route = ROUTES[`${(init?.method ?? 'GET').toUpperCase()} ${new URL(url, window.location.origin).pathname}`];
    if (!route) return realFetch(input, init);
    const body = init?.body ? (JSON.parse(String(init.body)) as Body) : {};
    await new Promise((r) => setTimeout(r, 250));
    const headers = { 'content-type': 'application/json' };
    try {
      return new Response(JSON.stringify({ meta: null, data: route(body) }), { headers });
    } catch (refusal) {
      if (!(refusal instanceof Refusal)) throw refusal;
      return new Response(JSON.stringify(refusal.body), { status: refusal.status, headers });
    }
  };
}
