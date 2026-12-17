// The browser and the operating system a User-Agent header names. It is what the browser says
// about itself, not a check: names that are not matched are left out (null), not guessed.
// Browsers freeze parts of the string (macOS stays "10_15_7", Windows 11 says "Windows NT 10.0"),
// so only what the string still tells is returned.

export type UserAgentPart = { name: string; version: string | null };
export type ParsedUserAgent = { browser: UserAgentPart | null; os: UserAgentPart | null };

type Rule = { name: string; pattern: RegExp };

// First match wins: the browsers built on Chromium name Chrome too, Chrome names Safari.
const BROWSERS: readonly Rule[] = [
  { name: 'Microsoft Edge', pattern: /\bEdg(?:e|A|iOS)?\/([\d.]+)/ },
  { name: 'Opera', pattern: /\b(?:OPR|OPiOS)\/([\d.]+)/ },
  { name: 'Yandex Browser', pattern: /\bYaBrowser\/([\d.]+)/ },
  { name: 'Samsung Internet', pattern: /\bSamsungBrowser\/([\d.]+)/ },
  { name: 'Vivaldi', pattern: /\bVivaldi\/([\d.]+)/ },
  { name: 'Firefox', pattern: /\b(?:Firefox|FxiOS)\/([\d.]+)/ },
  { name: 'Chrome', pattern: /\b(?:Chrome|CriOS)\/([\d.]+)/ },
  { name: 'Safari', pattern: /\bVersion\/([\d.]+).*\bSafari\// },
];

const OPERATING_SYSTEMS: readonly Rule[] = [
  { name: 'iPadOS', pattern: /\biPad\b.*?\bOS (\d+(?:_\d+)*)/ },
  { name: 'iOS', pattern: /\biPhone\b.*?\bOS (\d+(?:_\d+)*)/ },
  { name: 'Android', pattern: /\bAndroid (\d+(?:\.\d+)*)/ },
  { name: 'ChromeOS', pattern: /\bCrOS \S+ ([\d.]+)/ },
  { name: 'Windows', pattern: /\bWindows NT ([\d.]+)/ },
  { name: 'macOS', pattern: /\bMac OS X (\d+(?:[_.]\d+)*)/ },
  { name: 'Linux', pattern: /\bLinux\b()/ },
];

// "Windows NT 10.0" is Windows 10 and 11 alike.
const WINDOWS_VERSIONS: Record<string, string> = { '10.0': '10/11', '6.3': '8.1', '6.2': '8', '6.1': '7' };

function match(userAgent: string, rules: readonly Rule[]): UserAgentPart | null {
  for (const { name, pattern } of rules) {
    const found = pattern.exec(userAgent);
    if (found) return { name, version: found[1] ? found[1].replace(/_/g, '.') : null };
  }
  return null;
}

export function parseUserAgent(userAgent: string): ParsedUserAgent {
  const os = match(userAgent, OPERATING_SYSTEMS);
  return {
    browser: match(userAgent, BROWSERS),
    os:
      os?.name === 'Windows' && os.version
        ? { name: os.name, version: WINDOWS_VERSIONS[os.version] ?? os.version }
        : // macOS has reported 10.15.7 since macOS 11: the number says nothing.
          os?.name === 'macOS'
          ? { name: os.name, version: null }
          : os,
  };
}

/** The languages of an Accept-Language header, most preferred first, without their weights. */
export function parseAcceptLanguage(header: string): string[] {
  return header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const weight = params.map((p) => /^\s*q=([\d.]+)\s*$/.exec(p)?.[1]).find((q) => q !== undefined);
      return { tag: tag.trim(), weight: weight === undefined ? 1 : Number(weight) };
    })
    .filter(({ tag, weight }) => tag !== '' && tag !== '*' && weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .map(({ tag }) => tag);
}
