// Currency configuration per locale
export type CurrencyCode = 'USD' | 'EUR' | 'RUB';

export type CurrencyConfig = {
  code: CurrencyCode;
  symbol: string;
  rate: number; // Conversion rate from USD
};

const currencyByLocale: Record<string, CurrencyConfig> = {
  en: { code: 'USD', symbol: '$', rate: 1 },
  es: { code: 'EUR', symbol: '€', rate: 0.92 }, // ~1 EUR = 1.09 USD
  pt: { code: 'EUR', symbol: '€', rate: 0.92 },
  ru: { code: 'RUB', symbol: '₽', rate: 90 }, // 1 USD = 90 RUB
};

export function getCurrencyConfig(locale: string): CurrencyConfig {
  return currencyByLocale[locale] || currencyByLocale.en;
}

/**
 * Convert USD price to locale currency
 */
export function convertPrice(usdAmount: number, locale: string): number {
  const config = getCurrencyConfig(locale);
  const converted = usdAmount * config.rate;

  // Round to 2 decimals for USD/EUR, whole numbers for RUB
  if (config.code === 'RUB') {
    return Math.round(converted);
  }
  return Math.round(converted * 100) / 100;
}

/** A USD price as a page in `locale` shows it: converted, the sign before the amount, or after it for rubles. */
export function formatLocalPrice(usdAmount: number, locale: string): string {
  const { code, symbol } = getCurrencyConfig(locale);
  const amount = convertPrice(usdAmount, locale);
  return code === 'RUB' ? `${amount} ${symbol}` : `${symbol}${amount}`;
}

/**
 * Get just the currency symbol for a locale
 */
export function getCurrencySymbol(locale: string): string {
  return getCurrencyConfig(locale).symbol;
}
