import fs from 'fs';
import path from 'path';
import { fillPrices } from '@/lib/pricing/fillPrices';
import { parseArticleMarkdown } from './parseArticle';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/locales';
import { pageTextLocales } from '@/i18n/page-text-locales';

const baseBlogDir = path.join(process.cwd(), 'content/blog');

// The locales an article is written in. An article about one country exists only in that
// country's language and in English, so a missing file means "no such page", not "show English".
export function getPostLocales(slug: string): Locale[] {
  return routing.locales.filter((locale) => fs.existsSync(path.join(baseBlogDir, locale, `${slug}.md`)));
}

/** The locale a link to a post opens in from a page in `locale`: that language when the post is written in it, else English. */
export function blogPostLocale(slug: string, locale: Locale): Locale {
  return getPostLocales(slug).includes(locale) ? locale : 'en';
}

const BLOG_POST_PATH = /^\/blog\/([^/]+)$/;

/**
 * A link in a post written in `locale`, with the locale its target opens in: `/routing` becomes
 * `/es/routing`. A post the reader's language lacks, or a page without its own text in it, opens in
 * English, so the link goes straight to the page's canonical address instead of a redirect. Links
 * outside the site, to files and with a locale already are left as they are.
 */
function localizedHref(url: string, locale: Locale): string {
  if (!url.startsWith('/') || url.startsWith('//')) return url;
  const [, pathname, suffix] = /^([^?#]*)(.*)$/.exec(url) ?? ['', url, ''];
  const first = pathname.split('/')[1] ?? '';
  if (routing.locales.some((l) => l === first) || first === 'assets' || /\.[a-z0-9]+$/i.test(pathname)) return url;
  const post = BLOG_POST_PATH.exec(pathname);
  const target = post ? blogPostLocale(post[1], locale) : pageTextLocales(pathname).includes(locale) ? locale : 'en';
  return `/${target}${pathname === '/' ? '' : pathname}${suffix}`;
}

export async function getPostBySlug(slug: string, locale: string = 'en') {
  const filePath = path.join(baseBlogDir, locale, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const fileContent = fillPrices(fs.readFileSync(filePath, 'utf-8'));
  const postLocale = routing.locales.find((l) => l === locale) ?? 'en';
  const { frontmatter, blocks, faq } = parseArticleMarkdown(fileContent, (url) => localizedHref(url, postLocale));

  return {
    slug,
    title: frontmatter.title as string,
    date: frontmatter.date as string,
    lastReviewed: (frontmatter.lastReviewed as string) || null,
    updated: (frontmatter.updated as string) || null,
    excerpt: frontmatter.excerpt as string,
    // Meta description for search results (about 155 characters); the excerpt is the fallback.
    description: (frontmatter.description as string) || (frontmatter.excerpt as string),
    coverImage: frontmatter.coverImage as string | null,
    author: (frontmatter.author as string) || null,
    blocks,
    faq,
  };
}
