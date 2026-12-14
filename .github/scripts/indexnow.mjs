// Tells the IndexNow search engines (Bing, Yandex, Seznam, Naver) which pages changed, so they
// crawl them within hours instead of on their next visit. Google does not take IndexNow.
//
//   node .github/scripts/indexnow.mjs [--days N | --all]
//
// Reads the live sitemap of SITE_URL and submits the URLs whose lastmod is within the last N days
// (default 2), or every URL with --all. INDEXNOW_KEY must be the key the site serves at
// /indexnow.txt. Run by the deploy workflow after a deploy.

import process from 'node:process';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX_URLS = 10000;

const siteUrl = (process.env.SITE_URL ?? '').replace(/\/+$/, '');
const key = process.env.INDEXNOW_KEY ?? '';
if (!siteUrl || !key) {
  console.error('error: set SITE_URL and INDEXNOW_KEY');
  process.exit(1);
}

const args = process.argv.slice(2);
const all = args.includes('--all');
const daysIndex = args.indexOf('--days');
const days = daysIndex >= 0 ? Number(args[daysIndex + 1]) : 2;
if (!all && !(days > 0)) {
  console.error('error: --days takes a positive number');
  process.exit(1);
}

const served = await fetch(`${siteUrl}/indexnow.txt`);
if (!served.ok || (await served.text()).trim() !== key) {
  console.error(`error: ${siteUrl}/indexnow.txt does not serve INDEXNOW_KEY`);
  process.exit(1);
}

const sitemap = await (await fetch(`${siteUrl}/sitemap.xml`)).text();
const since = Date.now() - days * 24 * 60 * 60 * 1000;
const urls = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)]
  .map(([, entry]) => ({
    loc: /<loc>([^<]+)<\/loc>/.exec(entry)?.[1],
    lastmod: /<lastmod>([^<]+)<\/lastmod>/.exec(entry)?.[1],
  }))
  .filter(({ loc, lastmod }) => loc && (all || (lastmod && Date.parse(lastmod) >= since)))
  .map(({ loc }) => loc)
  .slice(0, MAX_URLS);

if (urls.length === 0) {
  console.log(all ? 'The sitemap lists no URLs.' : `No page changed in the last ${days} days.`);
  process.exit(0);
}

const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(siteUrl).host,
    key,
    keyLocation: `${siteUrl}/indexnow.txt`,
    urlList: urls,
  }),
});
// 200 and 202 both mean accepted (202: the key is still being checked).
if (response.status !== 200 && response.status !== 202) {
  console.error(`error: IndexNow answered ${response.status}: ${await response.text()}`);
  process.exit(1);
}
console.log(`Submitted ${urls.length} URL(s) to IndexNow (${response.status}).`);
