// The one place prices and data amounts are turned into text. Pure functions,
// safe in both server and client components.

/** Bare two-decimal amount without a symbol — the form schema.org `price` expects. */
export const usdAmount = (usd: number): string => usd.toFixed(2);

/** Display price in USD: symbol + two decimals. */
export const formatUsd = (usd: number): string => `$${usdAmount(usd)}`;

/** An amount in USD without the cents when it has none: a whole threshold reads as a whole number. */
export const formatUsdShort = (usd: number): string => (Number.isInteger(usd) ? `$${usd}` : formatUsd(usd));

/** An amount in any currency, its sign where the page's locale puts it; whole amounts without decimals. */
export const formatMoney = (amount: number, currency: string, locale: string): string => {
  const digits = Number.isInteger(amount) ? 0 : 2;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
};

const BYTES_PER_MB = 1024 ** 2;
const BYTES_PER_GB = 1024 ** 3;

/** Data usage in bytes, in the page's locale: megabytes below a gigabyte, gigabytes from there. */
export const formatBytes = (bytes: number, locale: string): string =>
  bytes < BYTES_PER_GB
    ? new Intl.NumberFormat(locale, { style: 'unit', unit: 'megabyte', maximumFractionDigits: 0 }).format(
        bytes / BYTES_PER_MB,
      )
    : new Intl.NumberFormat(locale, { style: 'unit', unit: 'gigabyte', maximumFractionDigits: 1 }).format(
        bytes / BYTES_PER_GB,
      );
