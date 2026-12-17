import React from 'react';
import { Link } from '@/i18n/routing';
import { blogPostLocale } from '@/lib/blog/getPostBySlug';
import type { Locale } from '@/i18n/locales';
import { canonicalLocale } from '@/i18n/page-text-locales';

// `[text](/path)` in a landing text: a link to a page of the site, the path without the locale.
const LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;
const BLOG_POST = /^\/blog\/([^/]+)$/;

/**
 * The locale a link opens in: a blog post or a page (page-text-locales) that is not written in the page's
 * language opens in English.
 */
function linkLocale(path: string, locale: Locale): Locale {
  const post = BLOG_POST.exec(path);
  return post ? blogPostLocale(post[1], locale) : canonicalLocale(locale, path);
}

type Props = { text: string; locale: Locale };

/** A landing text with its links. */
export default function LandingText({ text, locale }: Props) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const [whole, label, path] = match;
    parts.push(text.slice(last, match.index));
    parts.push(
      <Link
        key={match.index}
        href={path}
        locale={linkLocale(path, locale)}
      >
        {label}
      </Link>,
    );
    last = match.index + whole.length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}
