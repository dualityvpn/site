#!/usr/bin/env node
/**
 * check-no-hardcoded-prices — fail if a price, package size or device limit is
 * written into the site instead of being read from duality-config.
 *
 * Rule: a price is written in exactly one place (duality-config). The site
 * reads it through src/lib/pricing/catalog.ts and formats it in
 * src/lib/pricing/format.ts. This script scans every tracked source/content file
 * for literals that look like one and exits 1 if it finds any.
 *
 * Usage: npm run check:prices
 * Escape hatch for a genuine false positive: put `price-check-ignore` in a
 * comment on that line.
 */
import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const git = (...args) => execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8' });

const SCANNED = /\.(tsx?|jsx?|mjs|json|mdx?|txt|html)$/;
const SKIPPED = [
  /^package(-lock)?\.json$/,
  /^docs\//,
  /^[A-Z_]+\.md$/, // README.md, AGENTS.md, … (developer docs, not shipped)
  /^\.github\/scripts\/check-no-hardcoded-prices\.mjs$/,
  /^src\/lib\/utils\/currency\.ts$/, // FX rates and currency symbols, not prices
];

const RULES = [
  // $5.99, € 4, 500 ₽ — any non-zero amount next to a currency symbol.
  // A trailing quote is a regex replacement token ('$1'), not a price.
  { name: 'currency amount', re: /[$€₽]\s?(?!0(?![.,\d]))\d+(?:[.,]\d{1,2})?(?![\d'"`])|\b[1-9]\d*(?:[.,]\d{1,2})?\s?[$€₽]/ },
  // price: '4.99', priceUSD = 8, amount: 23.99 …
  { name: 'price field', re: /\b\w*(?:price|amount)\w*['"]?\s*[:=]\s*['"`]?(?!0(?![.\d]))\d+(?:\.\d+)?\b/i },
  // Charm-priced decimals on their own: 5.99, 49.90, 23.99.
  { name: 'price-like decimal', re: /(?<![\w.])[1-9]\d*\.(?:\d9|[1-9]0)(?![\w.%])/ },
  // 15 GB, 70GB, 500 MB, and the same units in Cyrillic.
  // (\b is ASCII-only, so a letter after the unit is excluded explicitly.)
  { name: 'data amount', re: /\b\d+\s?(?:GB|MB|ГБ|МБ)(?!\p{L})/iu },
  // The same in Persian, with Persian digits too: gigabyte, megabyte and their short forms (not gigahertz).
  { name: 'data amount', re: /(?<![\d۰-۹])[\d۰-۹]+\s?(?:گیگابایت|مگابایت|(?:گیگ|مگ)(?!\p{L}))/u },
  // Every 3 days, every week: the period of the free plan's recurring grant, in every locale of
  // the site. The messages write `{freeRecurringDays, plural, …}` and the value comes from the catalogue.
  {
    name: 'grant period',
    re: /(?<!\p{L})(?:every|cada|a cada|каждые|каждый|setiap)\s+\d+\s+(?:days?|días|dias|дн\p{L}*|день|hari)(?!\p{L})|\b\d+\s+günde\b|كل\s+\d+\s+(?:أيام|يوم)|هر\s+[\d۰-۹]+\s+روز|\bevery\s+week\b|\bper\s+week\b|\bweekly\s+(?:data|allowance|gb)|cada semana|todas as semanas|каждую неделю|her hafta|setiap minggu|كل أسبوع|هر هفته/iu,
  },
  // Up to 5 devices, in every locale of the site (en, es/pt, ru, tr, id, ar, fa). The messages
  // write `{maxDevices}` and the value comes from the catalogue.
  { name: 'device limit', re: /\b\d+\s+(?:devices?|dispositivos?|устройств|cihaz|perangkat|أجهزة|جهاز)/i },
  { name: 'device limit', re: /(?<![\d۰-۹])[\d۰-۹]+\s+دستگاه/u },
];

function violationsInText(text) {
  const found = [];
  text.split('\n').forEach((line, i) => {
    if (line.includes('price-check-ignore')) return;
    for (const rule of RULES) {
      const match = rule.re.exec(line);
      if (match) found.push({ line: i + 1, rule: rule.name, text: match[0].trim() });
    }
  });
  return found;
}

function checkLiterals() {
  const files = git('ls-files').split('\n').filter((f) => SCANNED.test(f) && !SKIPPED.some((s) => s.test(f)));
  const problems = [];
  for (const file of files) {
    for (const v of violationsInText(readFileSync(join(repoRoot, file), 'utf8'))) {
      problems.push(`${file}:${v.line}  ${v.rule}: "${v.text}"`);
    }
  }
  return problems;
}

const problems = checkLiterals();
if (problems.length) {
  console.error('Hardcoded price / plan figures found (they must come from duality-config):\n');
  for (const p of problems) console.error('  ' + p);
  console.error('\nRead them from src/lib/pricing/catalog.ts and format with src/lib/pricing/format.ts.');
  process.exit(1);
}
console.log('✓ No hardcoded prices, package sizes or device limits.');
